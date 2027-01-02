import { GUIDES, PATTERNS, CUES, diagram } from '../js/guides.js';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { calculateReadiness, buildRecoveryHeatmap, recentPainFlag, assessFatigueTrend } from '../js/recovery.js';
import { estimateNextTarget, getExerciseSubstitutions, getExerciseLibraryReview, generateRoutine, makeActiveWorkout } from '../js/engine.js';
import { kgToLb, lbToKg, cmToIn, inToCm, feetInchesToCm, cmToFeetInches } from '../js/units.js';
import { sealBackup, openBackup, workoutCsv } from '../js/portability.js';
import { calculatePlates, calculateEnergy } from '../js/engine.js';
import { upcomingKind, deleteSet, clampRest } from '../js/editing.js';
import { loadState, saveState } from '../js/storage.js';
import { buildTrainingAnalytics, getExerciseHistory } from '../js/analytics.js';
import { getExerciseLibrary } from '../js/engine.js';
import { WEEKDAY_LABELS, defaultWeekSchedule, normalizeWeekSchedule, buildCalendarWeek, localDateKey } from '../js/schedule.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW_BASE = 'https://raw.githubusercontent.com/n0nam3-bot/Fitness/main/';
const REQUIRED_IDS = [
  'appShell','navList','currentDateLabel','viewTitle','profileBadge','pageOverview','pageProfile','pagePlan','pageWorkout','pageNutrition','pageTools','pageProgress','pageBackup','toastRegion','globalProgress','globalProgressFill','globalProgressText','overviewCurrentWeight','overviewTargetWeight','overviewVolume','overviewStreak','nextWorkoutName','nextWorkoutMeta','startWorkoutBtn','generatePlanBtn','weightChart','weeklyActivity','profileForm','planSummary','routineDays','generateRoutineBtn','equipmentHint','issueGrid','issueNotice','workoutContent','restTimerLabel','startRestBtn','skipRestBtn','bmrValue','tdeeValue','calorieTargetValue','proteinTargetValue','energyForm','sessionCalories','warmupForm','warmupOutput','oneRmForm','oneRmOutput','plateForm','plateOutput','progressForm','weightLogList','photoInput','photoNote','photoGallery','exportBtn','importInput','resetBtn','backupStatus','unitSystemSelect','heightMetricInput','heightImperialInputs','heightCmInput','heightFtInput','heightInInput','profileCurrentWeightUnit','profileTargetWeightUnit','progressWeightUnit','progressLengthUnit','oneRmUnitLabel','proteinUnitNote','volumeChart','analyticsSessionCount','analyticsSetCount','analyticsWorkVolume','muscleVolumeList','exerciseHistorySelect','exerciseHistorySummary','exerciseHistoryTable','customBuilderPanel','builderRoutineName','builderDayName','builderFocus','builderExerciseSelect','builderExerciseHint','builderSets','builderRepMin','builderRepMax','builderRest','builderAddExerciseBtn','builderExerciseDraft','builderAddDayBtn','builderDayDraft','builderSaveBtn','savedRoutineList','readinessForm','sorenessGrid','readinessSummary','readinessHistory','recoveryHeatmap','progressionStyleSelect','effortCapSelect','deloadNextButton','deloadStatus','progressionGuidance','equipmentInventoryHint','weeklyScheduleEditor','saveWeeklyScheduleBtn','trainingCalendar'
];
const REQUIRED_STORAGE = ['fitness.v1.schema','fitness.v1.profile','fitness.v1.routines','fitness.v1.sessions','fitness.v1.progress','fitness.v1.settings'];
const errors=[];
const fail=message=>errors.push(message);

function walk(dir, relative='') {
  const out=[];
  for (const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
    if (entry.name==='.git' || entry.name==='.DS_Store') continue;
    const rel=relative?`${relative}/${entry.name}`:entry.name;
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())out.push(...walk(full,rel));else if(entry.isFile())out.push(rel);
  }
  return out;
}
function checkBalanced(source,label,openChar,closeChar) {
  let depth=0,quote=null,escape=false,lineComment=false,blockComment=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i],next=source[i+1];
    if(lineComment){if(ch==='\n')lineComment=false;continue;}
    if(blockComment){if(ch==='*'&&next==='/'){blockComment=false;i++;}continue;}
    if(quote){if(escape){escape=false;continue;}if(ch==='\\'){escape=true;continue;}if(ch===quote)quote=null;continue;}
    if(ch==='/'&&next==='/'){lineComment=true;i++;continue;}
    if(ch==='/'&&next==='*'){blockComment=true;i++;continue;}
    if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue;}
    if(ch===openChar)depth++;if(ch===closeChar){depth--;if(depth<0){fail(`${label}: unexpected ${closeChar}.`);return;}}
  }
  if(depth!==0)fail(`${label}: unbalanced ${openChar}${closeChar} delimiters.`);
  if(quote)fail(`${label}: unterminated string.`);
  if(blockComment)fail(`${label}: unterminated block comment.`);
}

const files=walk(ROOT);
const htmlPath=path.join(ROOT,'index.html');
const html=fs.readFileSync(htmlPath,'utf8');
for(const id of REQUIRED_IDS){const escaped=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(!new RegExp(`\\bid=["']${escaped}["']`).test(html))fail(`index.html: required DOM id "${id}" is missing.`);}
const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match=>match[1]);
const duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
if(duplicates.length)fail(`index.html: duplicate ids: ${[...new Set(duplicates)].join(', ')}.`);
for(const required of ['<!doctype html>','<main','</main>','<script type="module" src="./js/app.js"></script>','./css/styles.css'])if(!html.toLowerCase().includes(required.toLowerCase()))fail(`index.html: expected markup/reference "${required}" is missing.`);
const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
const htmlStack=[];
for(const tokenMatch of html.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g)){
  const token=tokenMatch[0];if(token.startsWith('<!--')||token.startsWith('<!'))continue;
  const name=tokenMatch[1].toLowerCase();
  if(token.startsWith('</')){const opened=htmlStack.pop();if(opened!==name)fail(`index.html: closing </${name}> does not match ${opened?`<${opened}>`:'an open element'}.`);}
  else if(!voidTags.has(name)&&!token.endsWith('/>'))htmlStack.push(name);
}
if(htmlStack.length)fail(`index.html: unclosed HTML elements: ${htmlStack.join(', ')}.`);

for(const file of files.filter(item=>item.endsWith('.js'))){
  const result=spawnSync(process.execPath,['--check',path.join(ROOT,file)],{encoding:'utf8'});
  if(result.status!==0)fail(`${file}: JavaScript syntax check failed: ${(result.stderr||result.stdout||'unknown error').trim()}`);
}
for(const file of files.filter(item=>item.endsWith('.css')))checkBalanced(fs.readFileSync(path.join(ROOT,file),'utf8'),file,'{','}');
for(const key of REQUIRED_STORAGE){if(!files.some(file=>file.startsWith('js/'))||!files.some(file=>file==='js/constants.js'&&fs.readFileSync(path.join(ROOT,file),'utf8').includes(key)))fail(`Local storage schema key "${key}" is not declared in js/constants.js.`);}

const exerciseIds=(await import('../js/exercises/index.js')).default.map(e=>e.id);
const builtIn=(await import('../js/exercises/index.js')).default;
for(const e of builtIn)if(/-(paused|slow-lowering)$/.test(e.id)&&String(e.gear)!==String(builtIn.find(b=>b.id===e.base).gear))fail(`${e.id}: equipment must match ${e.base}.`);
const exerciseFiles=walk(path.join(ROOT,'js/exercises')).filter(f=>f.includes('/'));
if(new Set(exerciseIds).size!==exerciseIds.length||exerciseFiles.length!==exerciseIds.length||!exerciseFiles.every(f=>exerciseIds.includes(path.basename(f,'.js'))))fail('js/exercises: each file needs one matching id in index.js.');
if(!exerciseIds.length)fail('Form guides: no exercises found.');
for(const id of exerciseIds){const [key,setup]=GUIDES[id]||[];const g=PATTERNS[key];
  if(!g||!setup||g.steps.length<2||g.steps.length>4||!g.avoid.length||!g.second||CUES[key]?.length!==2){fail(`Form guide invalid for ${id}`);continue;}
  for(const phase of ['start','finish'])if(g[phase].split(' ').length!==7||diagram(key,phase,id).includes('NaN'))fail(`Diagram invalid for ${id} ${phase}`);}
if(!fs.readFileSync(path.join(ROOT,'README.md'),'utf8').startsWith('# Unbenched v0.23.6'))fail('README.md: heading must name the current version.');
const {isRecord}=await import('../js/records.js');
const old=[{startedAt:'1',exercises:[{id:'x',logs:[{weight:50,reps:5}]}]}];
if(!isRecord(old,{id:'x',logs:[{weight:55,reps:5}]},0)||isRecord(old,{id:'x',logs:[{weight:50,reps:5}]},0)||isRecord([],{id:'x',logs:[{weight:55,reps:5}]},0))fail('Personal best detection failed.');
const {blockWeek,weeklyReview}=await import('../js/coach.js');
if(!blockWeek({startedAt:'2026-01-01'},Date.parse('2026-01-30')).lighter)fail('Training block: week 5 must be lighter.');
const lift=(day,weight)=>({startedAt:day,exercises:[{id:'x',name:'X',logs:[{weight,reps:5}]}]});
if(weeklyReview([lift('2026-01-01',50),lift('2026-01-08',55)],Date.parse('2026-01-09')).improved[0]!=='X')fail('Weekly review failed.');
const {checkGuides}=await import('./guides.js');
const brokenGuides=await checkGuides();
if(brokenGuides.length)fail(`Guides that do not open: ${brokenGuides.join('; ')}`);
const eng=await import('../js/engine.js');
const gearAll={equipmentInventory:['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight']};
const count=eng.getExerciseLibrary(gearAll).length;
eng.registerCustomExercises([{id:'custom-a',name:'<b>Mine',muscle:'Chest',gear:'bands'},{id:'bad',name:'x',muscle:'Chest',gear:'bands'}]);
const mine=eng.getExerciseLibrary(gearAll).filter(e=>e.custom);
if(mine.length!==1||mine[0].name.includes('<'))fail('Custom exercises failed.');
eng.registerCustomExercises([]);
if(eng.getExerciseLibrary(gearAll).length!==count)fail('Custom exercise removal failed.');
const {checkBoot}=await import('./boot.js');
const bootFailures=await checkBoot();
if(bootFailures.length)fail(`App fails to start: ${bootFailures.join('; ')}`);
const {sessionSummary}=await import('../js/records.js');
const totals=sessionSummary(old,{startedAt:'2026-01-02T10:00:00Z',finishedAt:'2026-01-02T10:30:00Z',exercises:[{id:'x',name:'X',logs:[{weight:55,reps:5},{weight:40,reps:5,kind:'warmup'}]}]});
if(totals.minutes!==30||totals.sets!==1||totals.volume!==275||totals.records.length!==1)fail('Workout summary failed.');
const {weekStreak,allRecords}=await import('../js/records.js');
if(weekStreak([{startedAt:'2026-01-07T12:00:00'},{startedAt:'2026-01-15T12:00:00'}],new Date('2026-01-20T12:00:00'))!==2)fail('Weekly streak failed.');
if(allRecords(old)[0].weight!==50)fail('Records list failed.');
const {SESSIONS,stepsFor}=await import('../js/beyond.js');
if(stepsFor('Cardio',['cardio']).length||Object.values(SESSIONS).some(s=>!s.length))fail('Beyond lifting screening failed.');
const {patternFor}=await import('../js/guides.js');
for(const [n,k] of [['Dumbbell floor press','floorpress'],['Cable pull-through','pullthrough'],['Dumbbell Sumo Squat','hangsquat']])if(patternFor({name:n,gear:[]},'x')!==k)fail(`Movement override failed for ${n}`);
const R=await import('../js/reports.js');
if(!R.calendarFile({weekSchedule:[0,-1,-1,-1,-1,-1,-1],sessions:[{name:'A'}]},'18:00')?.includes('RRULE:FREQ=WEEKLY'))fail('Calendar file failed.');
if(!R.needsBackup({},[1,2,3])||R.needsBackup({lastBackupAt:new Date().toISOString()},[1,2,3])||R.needsBackup({},[1]))fail('Backup reminder rule failed.');
const upper=(await import('../js/engine.js')).generateRoutine({goal:'hypertrophy',experience:'beginner',equipment:'gym',equipmentInventory:['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight'],days:4,issues:[]},{history:[]},{});
if(JSON.stringify(upper).includes('db-fly'))fail('Extra exercise took priority in a generated plan.');
const {riskTags,safeDay}=await import('../js/safety.js');
for(const [name,tag] of [['Pendlay Row','lower_back'],['Barbell overhead press','wrist'],['Barbell back squat','neck']])if(!riskTags(name).includes(tag))fail(`Injury rule missing: ${name} / ${tag}`);
const guarded=safeDay({exercises:[{id:'a',name:'A',avoid:['knee'],sets:5,repsMin:5,repsMax:5}]},['knee'],[],[],()=>[]);
if(guarded.day.exercises.length||guarded.removed[0]!=='A')fail('Flagged exercise reached a workout.');
const {assessCheckin,adaptDay}=await import('../js/adapt.js');
const bad=assessCheckin({sleepHours:3,energy:1,stress:5}),sample={exercises:[{id:'a',name:'A',muscle:'Chest',sets:3,repsMin:8,repsMax:12,targetWeightKg:100}]};
if(bad.level!=='rest'||assessCheckin({sleepHours:8,energy:4,stress:2,pain:5}).level!=='recovery'||assessCheckin({sleepHours:8,energy:4,stress:2}).level!=='normal')fail('Check-in levels failed.');
if(adaptDay(sample,assessCheckin({sleepHours:8,energy:4,stress:2,soreness:{chest:9}}),()=>[]).day.exercises.length)fail('Very sore muscle was not left out.');
const {practicePlan}=await import('../js/adapt.js');
const bar={muscle:'Chest',gear:['barbell']},calm={sleepHours:8,energy:4,stress:2};
if(practicePlan({settings:{unit:'lb'},exercise:bar,check:calm}).weight!==5||practicePlan({settings:{unit:'lb'},exercise:bar,check:{...calm,pain:5}}).weight!==2.5||practicePlan({settings:{unit:'lb',warmupKg:0},exercise:bar}).weight!==0)fail('Practice set weight failed.');
const G=await import('../js/guides.js');
for(const [id,[move,setup]] of Object.entries(G.GUIDES))if(!G.PATTERNS[move]||!setup||G.diagram(move,'finish',id).includes('NaN'))fail(`Movement invalid: ${id}`);
const knee=adaptDay({exercises:[{id:'x',name:'X',muscle:'Quads',avoid:['knee'],sets:3,repsMin:8,repsMax:12}]},assessCheckin({sleepHours:8,energy:4,stress:2,pain:5,painArea:'knee'}),()=>[]);
if(knee.day.exercises.length)fail('Painful area exercise was not removed.');
const {PROGRAMS,build}=await import('../js/programs.js');
const gym={equipment:'gym',equipmentInventory:['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight'],experience:'beginner'};
for(const issue of ['','shoulder','knee','lower_back','elbow','wrist'])for(const p of PROGRAMS){const r=build(p,{...gym,issues:issue?[issue]:[]});
  if(r.template.days.some(d=>d.exercises.length<3||d.exercises.some(x=>(issue&&x.avoid.includes(issue))||(p[3]!=='advanced'&&x.difficulty===2))))fail(`Program ${p[0]} failed with ${issue||'no limits'}`);}
const {getExerciseLibrary:homeLibrary}=await import('../js/engine.js');
const home={equipmentInventory:['bands','bodyweight'],homeSetup:[]},none=homeLibrary(home).map(e=>e.id);
if(!none.includes('band-bent-row'))fail('Anchor-free row missing.');
if(['band-row','band-pulldown','sit-stand','incline-pushup'].some(id=>none.includes(id))||!homeLibrary({...home,homeSetup:['anchor']}).some(e=>e.id==='band-row'))fail('Home setup filter failed.');
const indexPath=path.join(ROOT,'FILE_INDEX.md');
if(!fs.existsSync(indexPath))fail('FILE_INDEX.md is missing.');
else{
  const index=fs.readFileSync(indexPath,'utf8');
  for(const file of files){
    const url=RAW_BASE+file;
    if(!index.includes(`\`${file}\``))fail(`FILE_INDEX.md does not list repository file: ${file}`);
    if(!index.includes(url))fail(`FILE_INDEX.md is missing the exact raw URL for: ${file}`);
  }
  const listed=[...index.matchAll(/`([^`]+)`\s+\|\s+https:\/\/raw\.githubusercontent\.com\/n0nam3-bot\/Fitness\/main\//g)].map(match=>match[1]);
  for(const file of listed)if(!files.includes(file))fail(`FILE_INDEX.md lists a non-existent file: ${file}`);
}

// Unit conversion regression checks: internal storage remains canonical kg/cm.
const closeTo=(actual,expected,label)=>{if(!Number.isFinite(actual)||Math.abs(actual-expected)>0.02)fail(`${label}: expected ${expected}, received ${actual}.`);};
closeTo(kgToLb(80),176.37,'80 kg to pounds');
closeTo(lbToKg(176.37),80,'176.37 lb to kilograms');
closeTo(cmToIn(175),68.90,'175 cm to inches');
closeTo(inToCm(68.90),175,'68.90 in to centimeters');
closeTo(feetInchesToCm(5,10),177.8,'5 ft 10 in to centimeters');
const heightParts=cmToFeetInches(177.8);
if(heightParts.feet!==5||Math.abs(heightParts.inches-10)>0.02)fail(`177.8 cm to feet/inches: expected 5 ft 10 in, received ${heightParts.feet} ft ${heightParts.inches} in.`);
// Verify the selected unit persists through the existing localStorage settings record.
const originalLocalStorage=globalThis.localStorage;
const memoryStore=new Map();
globalThis.localStorage={
  getItem:key=>memoryStore.has(key)?memoryStore.get(key):null,
  setItem:(key,value)=>memoryStore.set(key,String(value)),
  removeItem:key=>memoryStore.delete(key)
};
const unitState=loadState();
if(unitState.settings.unit!=='kg')fail('Stored unit preference must default to kg for existing users.');
unitState.settings.unit='lb';
unitState.profile.equipmentInventory=['dumbbells','bodyweight'];
unitState.routines={sessions:[],customTemplates:[{id:'routine-test',name:'Test routine',createdAt:'2026-12-01T00:00:00.000Z',days:[{id:'day-test',name:'Upper',focus:'Upper body',exercises:[{id:'bench',sets:3,repsMin:8,repsMax:12,restSec:90}]}]}]};
saveState(unitState);
const reloadedUnitState=loadState();
if(reloadedUnitState.settings.unit!=='lb')fail('Stored lb preference did not survive save/load.');
if(reloadedUnitState.profile.equipmentInventory.join(',')!=='dumbbells,bodyweight')fail('User-managed equipment inventory did not survive storage reload.');
reloadedUnitState.progress.readinessChecks=[{dayKey:'2026-12-26',date:'2026-12-26T12:00:00.000Z',sleepHours:7.5,energy:4,stress:2,soreness:{chest:2}}];
reloadedUnitState.settings.progressionStyle='hypertrophy';reloadedUnitState.settings.effortCap=7;reloadedUnitState.settings.deloadNext=true;saveState(reloadedUnitState);
const reloadedRecoveryState=loadState();
if(reloadedRecoveryState.progress.readinessChecks.length!==1)fail('Daily readiness entries did not survive storage reload.');
if(reloadedRecoveryState.settings.progressionStyle!=='hypertrophy'||reloadedRecoveryState.settings.effortCap!==7||!reloadedRecoveryState.settings.deloadNext)fail('Progression preferences did not survive storage reload.');
memoryStore.set('fitness.v1.profile', JSON.stringify({ equipment: 'home' }));
const legacyProfileState=loadState();
if(legacyProfileState.profile.equipmentInventory.join(',')!=='bands,bodyweight')fail('Older profile records must migrate the selected equipment preset into a concrete inventory.');
memoryStore.set('fitness.v1.progress', JSON.stringify({ weightLogs: [], measurements: [] }));
memoryStore.set('fitness.v1.settings', JSON.stringify({ unit: 'lb' }));
const legacyState=loadState();
if(!Array.isArray(legacyState.progress.readinessChecks)||legacyState.progress.readinessChecks.length!==0)fail('Older backups must load without readinessChecks and default it to an empty array.');
if(legacyState.settings.progressionStyle!=='balanced'||legacyState.settings.effortCap!==8||legacyState.settings.deloadNext!==false)fail('Older settings must load with safe default progression preferences.');
if(reloadedUnitState.routines?.customTemplates?.[0]?.id!=='routine-test')fail('Saved custom routines did not survive storage reload.');
if(originalLocalStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=originalLocalStorage;
const constants=fs.readFileSync(path.join(ROOT,'js/constants.js'),'utf8');
{ const { nextUp, buildCalendarWeek } = await import('../js/schedule.js');
  const days=['Upper A','Lower A','Upper B','Lower B'].map(name=>({name})), at=d=>new Date(2026,11,d,18).toISOString();
  const log=(i,d)=>({dayIndex:i,routineName:days[i].name,startedAt:at(d)}), now=new Date(2027,0,1,12);
  const next=h=>nextUp(days,null,h,now).index;
  if(next([])!==0||next([log(0,29)])!==1||next([log(0,28),log(1,29)])!==2||next([log(3,26)])!==0)fail('Schedule: next workout must follow the last one logged.');
  if(next([{dayIndex:0,routineName:'Old plan day',startedAt:at(29)}])!==0)fail('Schedule: a day from another plan must be ignored.');
  const week=buildCalendarWeek(days,null,now,[log(0,29)]);
  if(!week[0].completed||week.filter(s=>s.completed).length!==1)fail('Schedule: a workout done a day late must tick its slot once.'); }
{ const { loadState } = await import('../js/storage.js'), old = globalThis.localStorage, store = new Map([['fitness.v1.sessions','{damaged']]);
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
  loadState();
  if (store.get('fitness.v1.sessions.damaged') !== '{damaged') fail('Storage: a damaged record must be copied aside.');
  globalThis.localStorage = old; }
if(/history=state\.sessions\.history\.slice/.test(fs.readFileSync(path.join(ROOT,'js/app.js'),'utf8'))) fail('Workout history must not be capped.');
{ const { loadable, lbToKg, kgToLb } = await import('../js/units.js'), lb = { unit: 'lb' }, bar = { gear: ['barbell'] };
  const get = (want, last) => Math.round(kgToLb(loadable(lbToKg(want), lbToKg(last), bar, lb)) * 10) / 10;
  if (get(121.5, 135) !== 120 || get(137.8, 135) !== 140 || get(135, 135) !== 135 || get(38, 0) !== 45) fail('Units: suggested weights must be loadable.');
  const readme = fs.readFileSync(path.join(ROOT,'README.md'),'utf8');
  const count = (await import('../js/exercises/index.js')).default.length, programs = Object.values(await import('../js/programs.js')).find(Array.isArray).length;
  if (!readme.includes(`${count} exercises`) || !readme.includes(`${programs} ready-made programs`)) fail(`README.md: should say ${count} exercises and ${programs} ready-made programs.`); }
{ const road = fs.readFileSync(path.join(ROOT,'ROADMAP.md'),'utf8'), [status, planned = ''] = road.split('## Planned Enhancements');
  const version = JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8')).version;
  if (/- \[x\]/i.test(planned)) fail('ROADMAP.md: finished items belong under Release Status, not Planned Enhancements.');
  if (!status.includes(`**v${version}`)) fail(`ROADMAP.md: v${version} is missing from Release Status.`); }
{ const { spawnSync } = await import('node:child_process');
  const flow = spawnSync(process.execPath, [path.join(ROOT,'tests/flow.js')], { encoding: 'utf8', timeout: 90000 });
  if (flow.status === 2 && !process.env.CI) console.log('Workout flow test skipped: no Chrome found.');
  else if (flow.status !== 0) fail(flow.stderr?.trim() || `Workout flow test did not run (status ${flow.status}).`); }
{ const { repPlan, harderThan } = await import('../js/reps.js'), ex = { id: 'a', sets: 2, repsMin: 8, repsMax: 12 };
  const hist = (reps, rpe = 8, weight = 0) => [{ exercises: [{ id: 'a', logs: reps.map(r => ({ reps: r, rpe, weight })) }] }];
  if (repPlan(ex, hist([10, 9])).target !== 10 || !repPlan(ex, hist([12, 12])).ready || repPlan(ex, hist([12, 12], 9)).ready || repPlan(ex, hist([12, 12], 8, 20)) !== null) fail('Reps: unweighted progression is wrong.');
  if (harderThan(ex, [{ id: 'a-paused' }])?.id !== 'a-paused') fail('Reps: harder variation not found.'); }
{ const { painHistory, painPanel } = await import('../js/painlog.js'), now = Date.parse('2027-01-02T12:00:00Z');
  const history = [{ startedAt: '2027-01-01T12:00:00Z', exercises: [{ name: 'Press', avoid: ['elbow'], logs: [{}] }, { name: '<b>', painArea: 'elbow', logs: [] }] }];
  const [row] = painHistory(history, [{ date: '2027-01-02T08:00:00Z', pain: 4, painArea: 'elbow' }], now);
  if (row.recent !== 2 || row.score !== 4 || row.before.join() !== 'Press' || painPanel(history, []).includes('<b>')) fail('Pain history: summary or escaping is wrong.'); }
if(/^## New in/m.test(fs.readFileSync(path.join(ROOT,'README.md'),'utf8')))fail('README.md: release notes belong in ROADMAP.md.');
if(!constants.includes("APP_VERSION = '0.23.6'"))fail('js/constants.js: APP_VERSION must be 0.23.6 for this release.');
const packageInfo=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
if(packageInfo.version!=='0.23.6')fail('package.json: version must match 0.23.6.');
const app=fs.readFileSync(path.join(ROOT,'js/app.js'),'utf8');
for(const marker of ['changeUnitSystem','weightFromDisplay(enteredWeight)','lengthFromDisplay(data.get(\'waist\'))','unitSystemSelect'])if(!app.includes(marker))fail(`js/app.js: unit preference behavior is missing ${marker}.`);
const storage=fs.readFileSync(path.join(ROOT,'js/storage.js'),'utf8');
const analyticsSource=fs.readFileSync(path.join(ROOT,'js/analytics.js'),'utf8');
const engineSource=fs.readFileSync(path.join(ROOT,'js/engine.js'),'utf8');
if(!storage.includes("mergedSettings.unit = mergedSettings.unit === 'lb' ? 'lb' : 'kg'"))fail('js/storage.js: unit preference must be normalized to kg or lb.');
if(!storage.includes('readinessChecks: Array.isArray(progress?.readinessChecks) ? progress.readinessChecks : []'))fail('js/storage.js: older progress records must default missing readinessChecks to an empty array.');
for(const marker of ['buildTrainingAnalytics','getExerciseHistory','estimatedVolume30dKg','muscleVolume7d'])if(!analyticsSource.includes(marker))fail(`js/analytics.js is missing analytics feature ${marker}.`);
for(const marker of ['getExerciseLibrary','EQUIPMENT_COMPAT','getExerciseSubstitutions','getExerciseLibraryReview','equipmentInventory','warmupSets','supersetGroup'])if(!engineSource.includes(marker))fail(`js/engine.js is missing routine depth feature ${marker}.`);
const appSource=fs.readFileSync(path.join(ROOT,'js/app.js'),'utf8');
for(const marker of ['saveCustomRoutine','useCustomRoutine','allowedIds','editDraftDay','handleRoutineBuilderChange','renderAnalytics','renderExerciseHistory','customTemplates'])if(!appSource.includes(marker))fail(`js/app.js is missing feature integration ${marker}.`);
for(const marker of ['saveReadinessCheckin','renderRecovery','renderProgressionControls','progressionStyleSelect','deloadNextButton','readinessChecks'])if(!appSource.includes(marker))fail(`js/app.js is missing recovery/progression integration ${marker}.`);
for(const marker of ['renderTrainingCalendar','saveWeeklySchedule','data-plan-substitute','data-edit-substitute','data-plan-warmup','data-plan-superset','data-edit-superset','scheduledFor',])if(!appSource.includes(marker))fail(`js/app.js is missing v0.0.5 integration ${marker}.`);
const scheduleSource=fs.readFileSync(path.join(ROOT,'js/schedule.js'),'utf8');
for(const marker of ['defaultWeekSchedule','normalizeWeekSchedule','buildCalendarWeek','localDateKey'])if(!scheduleSource.includes(marker))fail(`js/schedule.js is missing calendar feature ${marker}.`);


// Analytics regression checks use deterministic fixture sessions.
const fixtureSessions=[
  {id:'s1',routineName:'Upper A',startedAt:'2026-12-01T10:00:00.000Z',finishedAt:'2026-12-01T11:00:00.000Z',exercises:[{id:'bench',name:'Barbell bench press',muscle:'Chest',logs:[{weight:60,reps:8,rpe:8,pain:false},{weight:60,reps:8,rpe:8,pain:false}]}]},
  {id:'s2',routineName:'Upper B',startedAt:'2026-12-08T10:00:00.000Z',finishedAt:'2026-12-08T11:00:00.000Z',exercises:[{id:'bench',name:'Barbell bench press',muscle:'Chest',logs:[{weight:62.5,reps:8,rpe:8,pain:false}]}]}
];
const analytics=buildTrainingAnalytics(fixtureSessions,new Date('2026-12-09T12:00:00.000Z'));
if(analytics.sessionsTotal!==2)fail(`Analytics should count two completed sessions, received ${analytics.sessionsTotal}.`);
if(analytics.totalSets30d!==3)fail(`Analytics should count three logged working sets, received ${analytics.totalSets30d}.`);
if(analytics.weekly.reduce((sum,item)=>sum+item.sets,0)!==3)fail('Eight-week chart must account for all fixture sets in their respective weeks.');
if(Math.abs(analytics.estimatedVolume30dKg-1460)>0.01)fail(`Thirty-day load×reps total should be 1460 kg·reps, received ${analytics.estimatedVolume30dKg}.`);
if(analytics.muscleVolume7d.length!==1||analytics.muscleVolume7d[0].muscle!=='Chest'||analytics.muscleVolume7d[0].sets!==1)fail('Seven-day muscle distribution did not isolate the most recent chest set.');
const history=getExerciseHistory(fixtureSessions,'bench');
if(history.length!==2||Math.abs(history[1].bestEstimated1RmKg-62.5*(1+8/30))>0.01)fail('Exercise history or Epley estimate is incorrect.');
const filteredLibrary=getExerciseLibrary({equipment:'gym',issues:['shoulder']});
if(filteredLibrary.some(exercise=>exercise.avoid.includes('shoulder')))fail('Custom routine exercise library must honor shoulder screening flags.');
if(!filteredLibrary.length)fail('Custom routine exercise library should retain safe-tagged options.');

// Equipment inventory is concrete: every exercise must fit the selected items and issue flags.
const inventoryProfile={equipment:'gym',equipmentInventory:['dumbbells','bodyweight'],issues:[],goal:'hypertrophy',experience:'beginner',days:4};
const inventoryOverridesPreset=getExerciseLibrary({equipment:'home',equipmentInventory:['dumbbells','bench','bodyweight'],issues:[]});
if(!inventoryOverridesPreset.some(exercise=>exercise.id==='db-floor-press'))fail('Explicit equipment inventory must override the legacy equipment preset.');
if(inventoryOverridesPreset.some(exercise=>exercise.gear.some(item=>!['dumbbells','bench','bodyweight'].includes(item))))fail('Explicit inventory filtering must exclude every movement requiring unselected equipment.');
const inventoryLibrary=getExerciseLibrary(inventoryProfile);
if(!inventoryLibrary.length)fail('A dumbbell/bodyweight inventory should retain usable exercises.');
if(inventoryLibrary.some(exercise=>exercise.gear.some(gear=>!inventoryProfile.equipmentInventory.includes(gear))))fail('Exercise library returned a movement requiring unavailable equipment.');
const review=getExerciseLibraryReview(inventoryProfile);
if(review.available+review.equipmentExcluded+review.issueExcluded+review.bothExcluded!==review.total)fail('Exercise library review counts must account for every library exercise exactly once.');
const benchAlternatives=getExerciseSubstitutions('bench',inventoryProfile);
if(!benchAlternatives.some(exercise=>exercise.id==='db-floor-press'))fail('Bench press should offer a same-pattern dumbbell substitution when the selected inventory supports it.');
if(benchAlternatives.some(exercise=>exercise.gear.some(gear=>!inventoryProfile.equipmentInventory.includes(gear))))fail('Exercise substitutions must obey the active equipment inventory.');
const generatedFromInventory=generateRoutine(inventoryProfile,{history:[]},{});
if(generatedFromInventory.sessions.some(day=>day.exercises.some(exercise=>exercise.gear.some(gear=>!inventoryProfile.equipmentInventory.includes(gear)))))fail('Generated routine contains an exercise that is not supported by the saved equipment inventory.');
const boundedActive=makeActiveWorkout({name:'Test day',focus:'Test',dayIndex:2,exercises:[{id:'bench',sets:3,repsMin:8,repsMax:12,restSec:90,warmupSets:8,supersetGroup:'Z'}]});
if(boundedActive.dayIndex!==2||boundedActive.exercises[0].warmupSets!==4||boundedActive.exercises[0].supersetGroup!=='')fail('Active workout must preserve the planned day and normalize warm-up / superset settings.');

// Weekly schedule defaults, validation, date handling and completion mapping.
if(WEEKDAY_LABELS.join(',')!=='Mon,Tue,Wed,Thu,Fri,Sat,Sun')fail('Calendar weekday labels must be Monday-first.');
const fourDaySchedule=defaultWeekSchedule(4);
if(fourDaySchedule.length!==7||fourDaySchedule.filter(value=>value>=0).length!==4)fail('Four-day default schedule must assign four workouts and three rest days.');
const normalizedSchedule=normalizeWeekSchedule([0,1,2,3,4,5,99],4);
if(normalizedSchedule.join(',')!=='0,1,2,3,-1,-1,-1')fail('Invalid schedule day indexes must safely become rest days.');
if(localDateKey('2026-12-28')!=='2026-12-28')fail('Date-only scheduled dates must remain stable across time zones.');
const dateOnlyWeek=buildCalendarWeek([{name:'Session'}],[0],'2026-12-28',[]);
if(dateOnlyWeek[0].dateKey!=='2026-12-28')fail('Date-only calendar anchors must be interpreted in local calendar time.');
const calendarStart=new Date(2026,11,28,12,0,0);
const calendar=buildCalendarWeek([{name:'Upper A'},{name:'Lower A'}],[0,1,-1,-1,-1,-1,-1],calendarStart,[{dayIndex:0,finishedAt:new Date(2026,11,28,18,0,0).toISOString()}]);
if(calendar.length!==7||calendar[0].label!=='Mon'||calendar[0].dateKey!=='2026-12-28'||!calendar[0].completed||calendar[1].day?.name!=='Lower A'||!calendar[2].isRest)fail('Weekly calendar must map local weekdays, rest days and completed sessions correctly.');

// Warm-ups are excluded from volume and progression; drop sets add volume but do not create false progression.
const mixedSetSession=(offset,painOnWarmup=false)=>({id:`mixed-${offset}`,startedAt:new Date(Date.now()-(offset+1)*86400000).toISOString(),finishedAt:new Date(Date.now()-(offset+1)*86400000+3600000).toISOString(),dayIndex:0,exercises:[{id:'bench',name:'Barbell bench press',muscle:'Chest',sets:2,repsMin:8,repsMax:10,logs:[{kind:'warmup',weight:100,reps:3,rpe:5,pain:painOnWarmup},{kind:'working',weight:80,reps:10,rpe:7,pain:false},{kind:'working',weight:80,reps:10,rpe:7,pain:false},{kind:'drop',weight:55,reps:16,rpe:10,pain:false}]}]});
const mixedHistory=[mixedSetSession(0),mixedSetSession(1)];
const mixedProgression=estimateNextTarget('bench',{history:mixedHistory},'hypertrophy',{progressionStyle:'balanced',effortCap:8});
if(!(mixedProgression.weight>80))fail('Warm-up and high-effort drop sets must not distort working-set load progression.');
const warmupPain=estimateNextTarget('bench',{history:[mixedSetSession(1),mixedSetSession(0,true)]},'hypertrophy',{progressionStyle:'balanced',effortCap:8});
if(!warmupPain.caution)fail('Pain on a warm-up set must still stop automatic progression.');
const mixedAnalytics=buildTrainingAnalytics([mixedSetSession(0)],new Date());
if(mixedAnalytics.totalSets30d!==3)fail(`Analytics must count two working sets and one drop set, not the warm-up; received ${mixedAnalytics.totalSets30d}.`);
const mixedExerciseHistory=getExerciseHistory([mixedSetSession(0)],'bench');
if(mixedExerciseHistory.length!==1||mixedExerciseHistory[0].sets!==3||mixedExerciseHistory[0].bestLoadKg!==80)fail('Exercise history must exclude warm-up sets but retain working and drop sets.');
const dropOnlyFatigue=[0,1].map(offset=>({startedAt:new Date(Date.now()-(offset+1)*86400000).toISOString(),finishedAt:new Date(Date.now()-(offset+1)*86400000).toISOString(),exercises:[{logs:[{kind:'working',rpe:7,reps:10},{kind:'drop',rpe:10,reps:18}]}]}));
if(assessFatigueTrend(dropOnlyFatigue).suggestDeloadReview)fail('High-effort drop sets alone must not falsely signal repeated high working-set RPE.');

// Publishing must remain gated behind the audit and produce the artifact consumed by deploy.
const workflowPath=path.join(ROOT,'.github/workflows/extract-uploads.yml');
if(!fs.existsSync(workflowPath))fail('.github/workflows/extract-uploads.yml is missing.');
else{
  const workflow=fs.readFileSync(workflowPath,'utf8');
  for(const marker of ['node tests/audit.js','actions/upload-pages-artifact@v4','name: github-pages','actions/deploy-pages@v4','needs: prepare'])if(!workflow.includes(marker))fail(`Pages workflow is missing required deployment marker: ${marker}.`);
  if(workflow.indexOf('node tests/audit.js')>workflow.indexOf('actions/upload-pages-artifact@v4'))fail('Pages workflow must run the audit before uploading the Pages artifact.');
}

// Recovery/readiness logic tests (pure, deterministic; no browser or network).
const perfectReadiness = calculateReadiness({ sleepHours: 8, energy: 5, stress: 1, soreness: Object.fromEntries(['chest','back','legs'].map(key => [key, 0])) });
if (perfectReadiness.score !== 100) fail(`recovery.js: expected a 100 readiness score for ideal self-reported inputs; got ${perfectReadiness.score}.`);
const lowReadiness = calculateReadiness({ sleepHours: 3, energy: 1, stress: 5, soreness: { chest: 10, back: 10 } });
if (lowReadiness.score >= 40) fail(`recovery.js: poor self-reported inputs should produce a cautious lower score; got ${lowReadiness.score}.`);
const recentDate = new Date().toISOString();
const heatmap = buildRecoveryHeatmap([{ startedAt: recentDate, finishedAt: recentDate, exercises: [{ muscle: 'Chest', logs: [{}, {}, {}] }, { muscle: 'Upper chest', logs: [{}, {}] }] }], [{ date: recentDate, soreness: { chest: 8 } }]);
const chestHeat = heatmap.find(item => item.id === 'chest');
if (!chestHeat || chestHeat.label !== 'Chest' || chestHeat.sorenessLabel !== 'High reported soreness' || chestHeat.sets7d !== 5 || chestHeat.soreness !== 8 || chestHeat.heatLevel !== 'high') fail('recovery.js: heatmap must preserve body-part labels and combine recent sets with current soreness report.');
if (!recentPainFlag([{ finishedAt: recentDate, exercises: [{ logs: [{ pain: true, loggedAt: recentDate }] }] }])) fail('recovery.js: a recent pain report must be surfaced separately from readiness.');
const mixedHeatmap=buildRecoveryHeatmap([{startedAt:recentDate,finishedAt:recentDate,exercises:[{muscle:'Chest',logs:[{kind:'warmup'},{kind:'working'},{kind:'drop'}]}]}],[]);
if(mixedHeatmap.find(item=>item.id==='chest')?.sets7d!==2)fail('Recovery exposure must exclude warm-up sets but include working and drop sets.');
const hardSessions = [0,1].map(offset => ({ startedAt: new Date(Date.now() - offset * 86400000).toISOString(), finishedAt: new Date(Date.now() - offset * 86400000).toISOString(), exercises: [{ logs: [{ rpe: 9, reps: 8 }, { rpe: 9, reps: 8 }] }] }));
if (!assessFatigueTrend(hardSessions).suggestDeloadReview) fail('recovery.js: repeated high-effort sessions should raise a deload review signal.');
const progressionHistory = { history: [0,1].map(offset => ({ startedAt: new Date(Date.now() - (offset + 1) * 86400000).toISOString(), exercises: [{ id: 'bench', sets: 2, repsMin: 8, repsMax: 10, logs: [{ weight: 80, reps: 10, rpe: 8 }, { weight: 80, reps: 10, rpe: 8 }] }] })) };
const progressed = estimateNextTarget('bench', progressionHistory, 'hypertrophy', { progressionStyle: 'balanced', effortCap: 8 });
if (!(progressed.weight > 80)) fail('engine.js: two successful sessions should permit a small load increase.');
const held = estimateNextTarget('bench', progressionHistory, 'hypertrophy', { progressionStyle: 'balanced', effortCap: 7 });
if (held.weight !== 80) fail('engine.js: a session over the selected RPE cap must not progress load.');
const hypertrophyHistory = { history: progressionHistory.history.map(session => ({ ...session, exercises: session.exercises.map(exercise => ({ ...exercise, logs: exercise.logs.map(log => ({ ...log, rpe: 7 })) })) })) };
const hypertrophyProgress = estimateNextTarget('bench', hypertrophyHistory, 'hypertrophy', { progressionStyle: 'hypertrophy', effortCap: 8 });
if (hypertrophyProgress.volumeDelta !== 1) fail('engine.js: hypertrophy style should suggest a cautious extra set after repeated controlled top-range sessions.');
const lighter = estimateNextTarget('bench', progressionHistory, 'hypertrophy', { deloadNext: true });
if (!lighter.deload || lighter.volumeDelta !== -1 || lighter.weight >= 80) fail('engine.js: queued deload must reduce load and one working set.');

const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
if(!sw.includes("'fitness-v0.23.6'"))fail('sw.js: cache name must match the release.');
for(const file of files.filter(f=>/^(js|css|icons)\//.test(f)))if(!sw.includes(`./${file}`))fail(`sw.js: ${file} is not precached.`);
const sealed=await sealBackup({app:'Fitness',state:{profile:{},sessions:{history:[]}},photos:[]});
await openBackup(JSON.parse(JSON.stringify(sealed))).catch(()=>fail('Backup round-trip failed.'));
await openBackup({...sealed,state:{profile:{age:1},sessions:{}}}).then(()=>fail('Altered backup was accepted.'),()=>{});
await openBackup({app:'Fitness',state:sealed.state}).catch(()=>fail('Legacy backup was rejected.'));
if(!workoutCsv({sessions:{history:[{routineName:'=A,B',exercises:[{logs:[{reps:5}]}]}]}}).includes(`"'=A,B"`))fail('CSV escaping failed.');

const owned=calculatePlates(100,20,[{plate:25,pairs:1},{plate:20,pairs:2}]);
if(owned.remaining!==0||owned.result[0].plate!==20||owned.result[0].count!==2)fail('Limited plate inventory should find the exact load.');
if(calculatePlates(100,20,[{plate:15,pairs:1}]).remaining!==25)fail('Plate shortfall is wrong.');
const person={age:30,sex:'male',heightCm:180,weightKg:80,activity:1.2,goal:'hypertrophy'};
if(calculateEnergy(person).protein!==144||calculateEnergy(person,{proteinPerKg:9,adjustment:-9000}).adjustment!==-500)fail('Energy assumptions are wrong.');
if(calculateEnergy({...person,age:16},{adjustment:-500}).adjustment!==200)fail('Custom calorie adjustment must be ignored under 18.');

const edited={sets:3,warmupSets:1,logs:[{kind:'working'}]};
if(upcomingKind(edited,0)!=='warmup'||upcomingKind(edited,1)!=='working'||upcomingKind(edited,3)!=='drop')fail('Set kinds are wrong after a deletion.');
if(deleteSet({exercises:[edited]},0,0)!==false||edited.logs.length)fail('Set deletion failed.');
if(clampRest(5)!==15||clampRest(9999)!==600||clampRest('x')!==90)fail('Rest limits are wrong.');

if(errors.length){console.error(`FITNESS AUDIT FAILED (${errors.length})`);errors.forEach((error,index)=>console.error(`${index+1}. ${error}`));process.exit(1);}
console.log(`FITNESS AUDIT PASSED — ${files.length} repository files checked; ${REQUIRED_IDS.length} required DOM IDs; ${REQUIRED_STORAGE.length} storage keys; equipment screening, substitutions, set types, calendar scheduling, recovery, progression, unit conversions and gated Pages deployment verified.`);
