import { sealBackup, openBackup, workoutCsv, measurementCsv } from './portability.js';
import './pwa.js';
import { upcomingKind, clampRest, deleteSet, editSetDialog } from './editing.js';
import { APP_VERSION, DEFAULT_STATE, GOAL_LABELS, EQUIPMENT_LABELS, ISSUE_LABELS, EQUIPMENT_ITEMS, EQUIPMENT_PRESETS } from './constants.js';
import { damagedCopies, loadState, saveState, clearState, getPhotos, savePhoto, deletePhoto, clearPhotos, compressImage, blobToDataUrl, dataUrlToBlob } from './storage.js';
import { applyTheme, bindThemeControls } from './theme.js';
import './guides.js';

import { assessCheckin, adaptDay, flagHtml, bindWarmupSetting } from './adapt.js';
import { initReports, initBackupReminder } from './reports.js';
import './directory.js';
import './programs.js';
import { safeDay } from './safety.js';
import { openSetup } from './setup.js';
import { registerCustomExercises, currentId } from './engine.js';
import { applyReturn, stepBack, painRow, returnPanel } from './return.js';
import { initRestDay, showRestDay } from './restday.js';
import { painPanel } from './painlog.js';
import { repPlan } from './reps.js';
import { initSession, decorate, stopExercise, prepLine } from './session.js';
import { coachPanel, blockWeek, lighten } from './coach.js';
import { lastSets, bestSet, isRecord, sessionSummary, weekStreak, allRecords } from './records.js';
import { generateRoutine, makeActiveWorkout, calculateEnergy, estimateWorkoutCalories, calculateWarmup, estimateOneRm, calculatePlates, getIssueWarning, profileSummary, getExerciseLibrary, getExerciseSubstitutions, getExerciseLibraryReview, getExerciseGearLabel } from './engine.js';
import { buildTrainingAnalytics, getExerciseHistory } from './analytics.js';
import { RECOVERY_MUSCLES, calculateReadiness, buildRecoveryHeatmap, recentPainFlag, assessFatigueTrend } from './recovery.js';
import { loadable, kgToLb, lbToKg, cmToIn, inToCm, feetInchesToCm, cmToFeetInches } from './units.js';
import { WEEKDAY_LABELS, defaultWeekSchedule, normalizeWeekSchedule, buildCalendarWeek, nextUp } from './schedule.js';

let state = loadState();
registerCustomExercises(state.settings.customExercises);
let currentView = 'overview';
let restInterval = null;
let restSeconds = 0;
let restEndsAt = 0;
let historyLimit = 20;
let openSession = '';
let audioContext = null;
// Phones only allow sound from a context that a tap or key press has started, so create one and reuse it.
function unlockAudio(){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audioContext||=new Ctx();if(audioContext.state!=='running')audioContext.resume();}catch{}}
for(const type of ['pointerdown','keydown'])document.addEventListener(type,unlockAudio,{passive:true});
let routineDraftDays = [];
let routineDraftExercises = [];
let editingRoutineId = null;
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const fmt = value => Number(value).toLocaleString(undefined,{maximumFractionDigits:1});
const dateLabel = value => new Date(value).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const isoDay = value => new Date(value).toISOString().slice(0,10);
const isImperial = () => state.settings.unit === 'lb';
const weightUnit = () => isImperial() ? 'lb' : 'kg';
const lengthUnit = () => isImperial() ? 'in' : 'cm';
const weightToDisplay = value => isImperial() ? kgToLb(value) : Number(value);
const weightFromDisplay = value => isImperial() ? lbToKg(value) : Number(value);
const lengthToDisplay = value => isImperial() ? cmToIn(value) : Number(value);
const lengthFromDisplay = value => isImperial() ? inToCm(value) : Number(value);
const displayNumber = value => fmt(value);

function persist() {keepAwake(); registerCustomExercises(state.settings.customExercises); applyTheme(state.settings.colors); try { saveState(state); } catch (error) { toast(`Could not save locally: ${error.message}`,true); } }
function toast(message,isError=false) {
  const node=document.createElement('div');node.className=`toast${isError?' error':''}`;node.textContent=message;$('#toastRegion').append(node);setTimeout(()=>node.remove(),3800);
}
function hydratePlates(){const form=$('#plateForm');form.elements.inventory.value=state.settings.plates?.[form.elements.set.value==='lb'?'lb':'kg']||'';}
function navigate(view) {
  const page=$(`[data-page="${view}"]`);if(!page)return;
  currentView=view;
  $$('.nav-item[data-view]').forEach(item=>item.dataset.view===view?item.setAttribute('aria-current','page'):item.removeAttribute('aria-current'));
  if(view==='tools')hydratePlates();
  $('#viewTitle').focus({preventScroll:true});
  $$('.page-view').forEach(item=>item.classList.toggle('active',item===page));
  $$('.nav-item[data-view]').forEach(item=>item.classList.toggle('active',item.dataset.view===view));
  $('#viewTitle').textContent=({overview:'Overview',profile:'My profile',plan:'Training plan',workout:'Workout',nutrition:'Nutrition',tools:'Training tools',progress:'Progress',backup:'Settings'})[view]||'Overview';
  if(view==='overview')renderOverview();if(view==='plan'){renderPlan();renderProgressionControls();}if(view==='workout')renderWorkout();if(view==='nutrition')renderNutrition();if(view==='progress')renderProgress();
  window.scrollTo({top:0,behavior:'smooth'});
}
function progressTask(label,task) {
  const panel=$('#globalProgress'),fill=$('#globalProgressFill'),text=$('#globalProgressText');panel.hidden=false;text.textContent=label;fill.style.width='8%';
  let value=8;const timer=setInterval(()=>{value=Math.min(91,value+Math.random()*13);fill.style.width=`${value}%`;},120);
  return Promise.resolve().then(task).then(result=>{clearInterval(timer);fill.style.width='100%';text.textContent='Done';return result;}).finally(()=>setTimeout(()=>{panel.hidden=true;fill.style.width='0%';},450));
}
function hydrateProfileForm() {
  document.querySelectorAll('[name="homeSetup"]').forEach(box=>{box.checked=!Array.isArray(state.profile.homeSetup)||state.profile.homeSetup.includes(box.value);});
  const form=$('#profileForm');
  Object.entries(state.profile).forEach(([key,value])=>{
    const field=form.elements.namedItem(key);if(!field||key==='issues')return;
    if(key==='weightKg'||key==='targetWeightKg')field.value=displayNumber(weightToDisplay(value));
    else if(key!=='heightCm')field.value=value;
    else field.value=value;
  });
  const imperial=isImperial();
  $('#unitSystemSelect').value=weightUnit();
  $('#heightMetricInput').hidden=imperial;
  $('#heightCmInput').disabled=imperial;
  $('#heightImperialInputs').hidden=!imperial;
  $('#heightFtInput').disabled=!imperial;
  $('#heightInInput').disabled=!imperial;
  ['weightKg','targetWeightKg'].forEach(name=>{const input=form.elements.namedItem(name);input.min=imperial?'66':'30';input.max=imperial?'770':'350';});
  const progressWeight=$('#progressForm').elements.namedItem('weight');progressWeight.min=imperial?'66':'30';progressWeight.max=imperial?'770':'350';
  ['waist','chest','arm'].forEach(name=>{const input=$('#progressForm').elements.namedItem(name);input.min=imperial?'10':'25';input.max=imperial?'100':'250';});
  if(imperial){
    const height=cmToFeetInches(state.profile.heightCm);
    $('#heightFtInput').value=height.feet;
    $('#heightInInput').value=height.inches;
  }else{
    $('#heightCmInput').value=state.profile.heightCm;
  }
  ['profileCurrentWeightUnit','profileTargetWeightUnit','progressWeightUnit','oneRmUnitLabel'].forEach(id=>$('#'+id).textContent=weightUnit());
  $('#progressLengthUnit').textContent=lengthUnit();
  $$('.progressLengthUnit').forEach(node=>node.textContent=lengthUnit());
  $('#proteinUnitNote').textContent=imperial?'0.73–1.0 g per lb body weight':'1.6–2.2 g per kg body weight';
  $$('input[name="issues"]',form).forEach(input=>input.checked=state.profile.issues.includes(input.value));
  $$('input[name="equipmentInventory"]',form).forEach(input=>input.checked=(state.profile.equipmentInventory||EQUIPMENT_PRESETS[state.profile.equipment]||[]).includes(input.value));
  const gearHint=$('#equipmentInventoryHint');if(gearHint)gearHint.textContent=`${(state.profile.equipmentInventory||[]).length} equipment items selected. Exercise choices use this exact inventory.`;
  $('#issueNotice').querySelector('p').textContent=getIssueWarning(state.profile.issues);
}
function readProfileForm() {
  const form=$('#profileForm');const data=new FormData(form);
  ['age','activity','days'].forEach(key=>{const raw=String(data.get(key)??'').trim();if(!raw)return;const value=Number(raw);if(Number.isFinite(value))state.profile[key]=value;});
  ['weightKg','targetWeightKg'].forEach(key=>{const raw=String(data.get(key)??'').trim();if(!raw)return;const value=Number(raw);if(Number.isFinite(value))state.profile[key]=weightFromDisplay(value);});
  if(isImperial()){
    const feet=String(data.get('heightFtDisplay')??'').trim();
    const inches=String(data.get('heightInDisplay')??'').trim();
    if(feet!==''){
      const heightCm=feetInchesToCm(feet,inches||0);
      if(Number.isFinite(heightCm))state.profile.heightCm=heightCm;
    }
  }else{
    const height=String(data.get('heightCm')??'').trim();
    if(height!==''){const value=Number(height);if(Number.isFinite(value))state.profile.heightCm=value;}
  }
  ['sex','goal','experience','equipment'].forEach(key=>{if(data.get(key))state.profile[key]=data.get(key);});
  state.profile.issues=data.getAll('issues');
  state.profile.equipmentInventory=data.getAll('equipmentInventory');
  state.profile.homeSetup=data.getAll('homeSetup');
  state.profile.days=Math.max(2,Math.min(6,state.profile.days));
  const gearHint=$('#equipmentInventoryHint');if(gearHint)gearHint.textContent=state.profile.equipmentInventory.length?`${state.profile.equipmentInventory.length} equipment items selected. Exercise choices use this exact inventory.`:'No equipment selected. Add bodyweight or another available item to generate movements.';
  persist();$('#issueNotice').querySelector('p').textContent=getIssueWarning(state.profile.issues);renderOverview();renderNutrition();
}
function changeUnitSystem(nextUnit){
  const previousUnit=state.settings.unit;
  const next=nextUnit==='lb'?'lb':'kg';
  const toolInputs=[
    $('#warmupForm').elements.weight,
    $('#oneRmForm').elements.weight,
    $('#plateForm').elements.target,
    $('#plateForm').elements.bar
  ];
  const convertToolValue=value=>{
    const numeric=Number(value);
    if(!Number.isFinite(numeric)||numeric<=0||previousUnit===next)return value;
    return fmt(next==='lb'?kgToLb(numeric):lbToKg(numeric));
  };
  readProfileForm();
  state.settings.unit=next;
  toolInputs.forEach(input=>{input.value=convertToolValue(input.value);});
  $('#warmupForm').elements.unit.value=weightUnit();
  $('#plateForm').elements.set.value=isImperial()?'lb':'standard';
  $('#warmupUnitLabel').textContent=weightUnit();
  $('#plateTargetUnitLabel').textContent=weightUnit();
  $('#plateBarUnitLabel').textContent=weightUnit();
  persist();
  hydrateProfileForm();
  renderOverview();renderProgress();renderNutrition();renderAnalytics();
  if(currentView==='workout')renderWorkout();
  toast(`Units changed to ${isImperial()?'pounds and feet / inches':'kilograms and centimeters'}.`);
}
document.addEventListener('click',event=>{
  const action=event.target.closest('[data-block]')?.dataset.block;if(!action||!state.routines)return;
  if(action==='start')state.routines.block={startedAt:new Date().toISOString()};else delete state.routines.block;
  persist();renderOverview();
});
function bodyKnown(){
  const example=DEFAULT_STATE.profile,p=state.profile;
  return Boolean(state.settings.bodyConfirmed||state.progress.weightLogs.length||['age','heightCm','weightKg','targetWeightKg'].some(key=>Math.abs(Number(p[key])-example[key])>0.5));
}
function showDamaged(){
  const keys=damagedCopies();if(!keys.length||$('#damagedPanel'))return;
  $('#pageBackup').insertAdjacentHTML('afterbegin','<article class="panel" id="damagedPanel"><h2>A saved record could not be read</h2><p>The app started that part fresh and kept a copy. Download it before resetting anything.</p><button type="button" class="button button-primary">Download copy</button></article>');
  $('#damagedPanel button').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])))],{type:'application/json'}));link.download='unbenched-damaged-record.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);};
  toast('A saved record could not be read. A copy is in Settings.',true);
}
function renderOverview() {
  showDamaged();
  renderTodayCards();
  showRestDay();
  hydrateReadinessForm();
  $('#coachPanel').innerHTML=coachPanel(state);
  const p=state.profile;$('#overviewCurrentWeight').textContent=bodyKnown()&&p.weightKg?`${fmt(weightToDisplay(p.weightKg))} ${weightUnit()}`:'Not set';$('#overviewTargetWeight').textContent=bodyKnown()&&p.targetWeightKg?`${fmt(weightToDisplay(p.targetWeightKg))} ${weightUnit()}`:'Not set';
  const since=Date.now()-7*86400000;const recent=state.sessions.history.filter(session=>new Date(session.finishedAt||session.startedAt).getTime()>=since);
  const volume=recent.reduce((sum,session)=>sum+session.exercises.reduce((inner,ex)=>inner+ex.logs.filter(log=>log.kind!=='warmup').length,0),0);$('#overviewVolume').innerHTML=`${volume} <small>sets</small>`;
  $('#overviewStreak').innerHTML=`${weekStreak(state.sessions.history)} <small>weeks</small>`;
  $('#startGuide').hidden=state.sessions.history.length>0;$('#startGuide').dataset.step=state.routines?.sessions?.length?3:1;
  const up=nextPlan(),next=up?.day;$('#nextWorkoutName').textContent=state.sessions.active?`${state.sessions.active.routineName} in progress`:next?.name||'Build your first plan';$('#nextWorkoutMeta').textContent=state.sessions.active?'Your active session is saved on this device.':next?`${up.trainedToday?'Done for today. This is next. ':up.rest?'Rest day on your calendar. This is next. ':''}${up.last?`Last: ${up.last.routineName}, ${new Date(up.last.startedAt).toLocaleDateString(undefined,{weekday:'short'})}. `:''}${next.exercises.length} exercises · ${profileSummary(p)}`:'Set your goal and equipment to create a tailored routine.';
  $('#startWorkoutBtn').textContent=state.sessions.active?'Resume workout':next?(todaysCheckin()?'Start workout':'Check in to start'):'Set up my plan';renderCheckinFlag();document.body.classList.toggle('training',Boolean(state.sessions.active));$('#activeWorkoutDot').hidden=!state.sessions.active;
  renderWeekly();drawWeightChart();
}
function renderWeekly() {
  const container=$('#weekDays');container.innerHTML='';const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];const now=new Date();const mondayOffset=(now.getDay()+6)%7;const monday=new Date(now);monday.setDate(now.getDate()-mondayOffset);let count=0;
  for(let i=0;i<7;i++){const date=new Date(monday);date.setDate(monday.getDate()+i);const done=state.sessions.history.some(session=>isoDay(session.finishedAt||session.startedAt)===isoDay(date));if(done)count++;const div=document.createElement('div');div.className=`day-chip${done?' done':''}`;div.innerHTML=`<span>${days[date.getDay()]}</span><div class="day-dot">${done?'✓':date.getDate()}</div>`;container.append(div);}
  $('#weeklyActivity').textContent=`${count} session${count===1?'':'s'} logged`;
}
function drawWeightChart() {
  const canvas=$('#weightChart');if(!canvas)return;const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(145*dpr));const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=rect.width,h=145;ctx.clearRect(0,0,w,h);
  const logs=[...state.progress.weightLogs].filter(row=>Number.isFinite(Number(row.weight))).sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);ctx.strokeStyle=tone('--line');ctx.lineWidth=1;
  for(let i=0;i<4;i++){const y=15+i*(h-33)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  if(!logs.length){ctx.fillStyle=tone('--muted');ctx.font='11px system-ui';ctx.fillText('Your weigh-ins will build this chart.',12,70);$('#weightChartSummary').textContent='Log a weigh-in to see your trend';return;}
  const values=logs.map(row=>weightToDisplay(Number(row.weight)));let min=Math.min(...values),max=Math.max(...values);if(max-min<1){min-=.5;max+=.5;}const points=values.map((value,index)=>({x:logs.length===1?w/2:12+index*(w-24)/(logs.length-1),y:12+(max-value)/(max-min)*(h-35)}));
  const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'rgba(182,243,107,.22)');gradient.addColorStop(1,'rgba(182,243,107,0)');ctx.beginPath();points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.lineTo(points.at(-1).x,h-15);ctx.lineTo(points[0].x,h-15);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  ctx.beginPath();points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.strokeStyle=tone('--accent');ctx.lineWidth=2;ctx.stroke();points.forEach(point=>{ctx.beginPath();ctx.arc(point.x,point.y,3,0,Math.PI*2);ctx.fillStyle=tone('--accent');ctx.fill();});
  $('#weightChartSummary').textContent=`${fmt(values[0])} → ${fmt(values.at(-1))} ${weightUnit()}`;
}
function renderPlan(){showReturn();
  const plan=state.routines;const summary=$('#planSummary'),days=$('#routineDays');
  if(!plan||!Array.isArray(plan.sessions)||!plan.sessions.length){summary.innerHTML='<div class="empty-state"><span>▦</span><h2>Your plan starts here.</h2><p>Generate a suggested split or build a custom routine below.</p></div>';days.innerHTML='<div class="empty-placeholder">No routine generated yet.</div>';$('#equipmentHint').textContent='Select your available equipment in My profile';renderSavedRoutines();renderTrainingCalendar();return;}
  const exerciseCount=plan.sessions.reduce((sum,day)=>sum+day.exercises.length,0);const emptyDayCount=plan.sessions.filter(day=>!day.exercises.length).length;const availableIds=new Set(getExerciseLibrary(state.profile).map(ex=>ex.id));const incompatibleCount=plan.sessions.reduce((sum,day)=>sum+day.exercises.filter(ex=>!availableIds.has(ex.id)).length,0);summary.innerHTML=`<div class="plan-overview"><div><div class="panel-kicker">${plan.customTemplateId?'CUSTOM ROUTINE':'GENERATED '+dateLabel(plan.generatedAt).toUpperCase()}</div><h2>${escapeHtml(plan.name||GOAL_LABELS[plan.goal]||'Training')} split</h2><p>${plan.customTemplateId?'Built and saved on this device.':`${profileSummary(state.profile)} · ${plan.issues?.length?`${plan.issues.length} injury filter(s) on`:'No injury filters on'}`} · ${plan.progressionStyle||state.settings.progressionStyle||'balanced'} progression${plan.deloadApplied?' · LIGHTER WEEK APPLIED':''}</p></div><div class="plan-stat"><strong>${plan.sessions.length}</strong><small>DAYS / WEEK</small></div><div class="plan-stat"><strong>${exerciseCount}</strong><small>EXERCISES</small></div><div class="plan-stat"><strong>${plan.sessions.reduce((n,day)=>n+day.exercises.reduce((a,ex)=>a+ex.sets,0),0)}</strong><small>WORKING SETS</small></div></div>${incompatibleCount?`<div class="screening-warning">${incompatibleCount} movement(s) in this saved plan no longer match your current equipment or injury filters. Replace them below or regenerate the plan before starting those sessions.</div>`:''}${emptyDayCount?`<div class="screening-warning">${emptyDayCount} training day(s) have no matching movements. Add suitable equipment or review injury filters, then regenerate your plan.</div>`:''}`;
  const review=getExerciseLibraryReview(state.profile);
  $('#equipmentHint').textContent=`${review.available} available · ${review.equipmentExcluded+review.bothExcluded} filtered by equipment · ${review.issueExcluded+review.bothExcluded} filtered by issue flags`;
  const openBefore=[...days.querySelectorAll('details.routine-card[open]')].map(card=>card.dataset.day);
  days.innerHTML=plan.sessions.map((day,index)=>`<article class="panel routine-card"><div class="routine-card-top"><div><h3>${escapeHtml(day.name)}</h3><small>${escapeHtml(day.focus)} · ${day.exercises.length} movements</small>${prepLine(day,state.profile)}</div><span class="day-tag">DAY ${index+1}</span></div>${day.exercises.map((ex,exerciseIndex)=>{const alternatives=getExerciseSubstitutions(ex.id,state.profile);const group=['A','B','C'].includes(ex.supersetGroup)?ex.supersetGroup:'';return `<div class="plan-exercise-item"><div class="exercise-row"><div><strong>${escapeHtml(ex.name)}</strong><small>${escapeHtml(ex.muscle)} · ${escapeHtml(getExerciseGearLabel(ex))}${group?` · SUPERSET ${group}`:''}</small></div><div class="exercise-meta">${ex.sets} × ${ex.repsMin}–${ex.repsMax}</div></div><button type="button" class="button button-secondary guide-open" data-guide="${escapeHtml(ex.name)}">Form and visual</button><div class="plan-exercise-controls"><label><span>Replace movement</span><select data-plan-substitute="${index}:${exerciseIndex}"><option value="">Keep ${escapeHtml(ex.name)}</option>${alternatives.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}: ${escapeHtml(item.reason)}</option>`).join('')}</select></label><label class="compact-control"><span>Warm-up sets</span><select data-plan-warmup="${index}:${exerciseIndex}">${[0,1,2,3,4].map(value=>`<option value="${value}" ${Number(ex.warmupSets||0)===value?'selected':''}>${value}</option>`).join('')}</select></label><label class="compact-control"><span>Superset</span><select data-plan-superset="${index}:${exerciseIndex}">${[['','None'],['A','A'],['B','B'],['C','C']].map(([value,label])=>`<option value="${value}" ${group===value?'selected':''}>${label}</option>`).join('')}</select></label></div>${availableIds.has(ex.id)?'':`<div class="plan-exercise-warning">This movement is not currently available under your equipment and issue settings. Choose a listed substitute or regenerate your plan.</div>`}</div>`;}).join('')}<button class="button button-secondary start-day" data-day-index="${index}" ${(!day.exercises.length||day.exercises.some(ex=>!availableIds.has(ex.id)))?'disabled title="Add available movements or replace movements that do not match your profile first."':''}>Start this session ↗</button></article>`).join('');
  foldDays(days,plan,openBefore);
  renderSavedRoutines();renderTrainingCalendar();
}
// One line per day, the next one first and open. Opened days stay open until the plan or next day changes.
function foldDays(host,plan,openBefore){
  const next=nextPlan()?.index||0,key=`${plan.generatedAt||plan.customTemplateId}|${next}`,same=host.dataset.key===key;
  host.dataset.key=key;
  [...host.querySelectorAll('article.routine-card')].forEach((card,i)=>{
    const fold=document.createElement('details'),head=document.createElement('summary'),start=card.querySelector('.start-day');
    fold.className=card.className;fold.dataset.day=i;fold.open=same?openBefore.includes(String(i)):i===next;
    head.append(card.querySelector('.routine-card-top'));
    if(i===next)head.querySelector('.day-tag').textContent=`NEXT · DAY ${i+1}`;
    for(const controls of card.querySelectorAll('.plan-exercise-controls')){
      const edit=document.createElement('details');edit.className='plan-edit';edit.innerHTML='<summary>Change</summary>';
      controls.replaceWith(edit);edit.append(controls);
    }
    const prep=head.querySelector('details');if(prep)prep.remove();
    start.remove();fold.append(head,start);if(prep)fold.append(prep);fold.append(...card.childNodes);card.replaceWith(fold);
  });
  for(let i=0;i<next;i++)host.append(host.firstElementChild);
}
function savedCustomRoutines(){return Array.isArray(state.routines?.customTemplates)?state.routines.customTemplates:[];}
function ensureRoutineContainer(){if(!state.routines)state.routines={sessions:[],customTemplates:[]};if(!Array.isArray(state.routines.customTemplates))state.routines.customTemplates=[];}
document.addEventListener('exercise-favorite',({detail})=>{
  const set=new Set(state.settings.favorites||[]);if(!set.delete(detail))set.add(detail);state.settings.favorites=[...set];persist();
});
document.addEventListener('exercise-custom',({detail})=>{
  const own=state.settings.customExercises||[];
  state.settings.customExercises=detail.remove?own.filter(e=>e.id!==detail.remove):[...own,detail];
  persist();refreshExercisePicker();
});
function refreshExercisePicker(){
  const select=$('#builderExerciseSelect');if(!select)return;
  const previous=select.value;const library=getExerciseLibrary(state.profile);
  select.innerHTML=library.map(ex=>`<option value="${escapeHtml(ex.id)}">${escapeHtml(ex.muscle)} · ${escapeHtml(ex.name)}</option>`).join('');
  if(library.some(ex=>ex.id===previous))select.value=previous;
  const review=getExerciseLibraryReview(state.profile);
  $('#builderExerciseHint').textContent=`${library.length} available · ${review.equipmentExcluded+review.bothExcluded} excluded by equipment · ${review.issueExcluded+review.bothExcluded} excluded by injury filters. Change equipment or filters in Profile.`;
}
function renderDraftBuilder(){
  const exerciseHost=$('#builderExerciseDraft');
  exerciseHost.innerHTML=routineDraftExercises.length?routineDraftExercises.map((ex,index)=>{const alternatives=getExerciseSubstitutions(ex.id,state.profile);const group=['A','B','C'].includes(ex.supersetGroup)?ex.supersetGroup:'';return `<div class="builder-exercise-row"><div><strong>${escapeHtml(ex.name)}</strong><small>${escapeHtml(ex.muscle)} · ${escapeHtml(getExerciseGearLabel(ex))}</small><label class="field builder-substitute-field"><span>Substitute</span><select data-edit-substitute="${index}"><option value="">Keep current movement</option>${alternatives.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}: ${escapeHtml(item.reason)}</option>`).join('')}</select></label><div class="builder-inline-fields"><label>Sets<input type="number" min="1" max="10" step="1" value="${ex.sets}" data-edit-exercise="sets" data-index="${index}"></label><label>Min reps<input type="number" min="1" max="50" step="1" value="${ex.repsMin}" data-edit-exercise="repsMin" data-index="${index}"></label><label>Max reps<input type="number" min="1" max="50" step="1" value="${ex.repsMax}" data-edit-exercise="repsMax" data-index="${index}"></label><label>Rest sec<input type="number" min="15" max="600" step="5" value="${ex.restSec}" data-edit-exercise="restSec" data-index="${index}"></label><label>Warm-up sets<input type="number" min="0" max="4" step="1" value="${Number(ex.warmupSets)||0}" data-edit-exercise="warmupSets" data-index="${index}"></label><label>Superset<select data-edit-superset="${index}"><option value="" ${!group?'selected':''}>None</option>${['A','B','C'].map(value=>`<option value="${value}" ${group===value?'selected':''}>Group ${value}</option>`).join('')}</select></label></div></div><div class="builder-row-actions"><button class="icon-button" type="button" data-draft-exercise-move="up" data-index="${index}" aria-label="Move ${escapeHtml(ex.name)} up" ${index===0?'disabled':''}>↑</button><button class="icon-button" type="button" data-draft-exercise-move="down" data-index="${index}" aria-label="Move ${escapeHtml(ex.name)} down" ${index===routineDraftExercises.length-1?'disabled':''}>↓</button><button class="button button-quiet" type="button" data-draft-exercise-remove="${index}">Remove</button></div></div>`;}).join(''):'<div class="empty-placeholder">Add movements to this training day.</div>';
  const dayHost=$('#builderDayDraft');
  dayHost.innerHTML=routineDraftDays.length?routineDraftDays.map((day,index)=>`<article class="builder-day-card"><div class="builder-day-head"><div><strong>${escapeHtml(day.name)}</strong><small>${escapeHtml(day.focus)} · ${day.exercises.length} movements</small>${prepLine(day,state.profile)}</div><div class="builder-row-actions"><button class="button button-secondary" type="button" data-draft-day-edit="${index}">Edit day</button><button class="icon-button" type="button" data-draft-day-move="up" data-index="${index}" aria-label="Move ${escapeHtml(day.name)} up" ${index===0?'disabled':''}>↑</button><button class="icon-button" type="button" data-draft-day-move="down" data-index="${index}" aria-label="Move ${escapeHtml(day.name)} down" ${index===routineDraftDays.length-1?'disabled':''}>↓</button><button class="button button-quiet" type="button" data-draft-day-remove="${index}">Remove day</button></div></div><div class="builder-day-exercises">${day.exercises.map(ex=>`<span>${escapeHtml(ex.name)} · ${Number(ex.warmupSets)||0} warm-up + ${ex.sets} working · ${ex.repsMin}–${ex.repsMax} reps${ex.supersetGroup?` · SS ${ex.supersetGroup}`:''}</span>`).join('')}</div></article>`).join(''):'<div class="empty-placeholder">Your routine outline will appear here. Build a day, then add it to the routine.</div>';
  $('#builderSaveBtn').textContent=editingRoutineId?'Update custom routine':'Save custom routine';
}
function handleRoutineBuilderChange(event){
  const substitute=event.target.closest('[data-edit-substitute]');
  if(substitute){const index=Number(substitute.dataset.editSubstitute);const existing=routineDraftExercises[index];const alternative=getExerciseLibrary(state.profile).find(item=>item.id===substitute.value);if(existing&&alternative){routineDraftExercises[index]={...alternative,sets:existing.sets,repsMin:existing.repsMin,repsMax:existing.repsMax,restSec:existing.restSec,warmupSets:Number(existing.warmupSets)||0,supersetGroup:existing.supersetGroup||'',targetWeightKg:existing.targetWeightKg||0,progressionNote:'Swapped in. Check it feels right.'};renderDraftBuilder();}return;}
  const superset=event.target.closest('[data-edit-superset]');
  if(superset){const exercise=routineDraftExercises[Number(superset.dataset.editSuperset)];if(exercise){exercise.supersetGroup=['A','B','C'].includes(superset.value)?superset.value:'';renderDraftBuilder();}return;}
  const field=event.target.closest('[data-edit-exercise]');if(!field)return;
  const exercise=routineDraftExercises[Number(field.dataset.index)];if(!exercise)return;
  const key=field.dataset.editExercise;const value=Number(field.value);const limits={sets:[1,10],repsMin:[1,50],repsMax:[1,50],restSec:[15,600],warmupSets:[0,4]};
  if(!Number.isInteger(value)||value<limits[key][0]||value>limits[key][1]){toast(`Enter a valid ${key} value.`,true);renderDraftBuilder();return;}
  exercise[key]=value;
  if(exercise.repsMin>exercise.repsMax){toast('Minimum reps cannot exceed maximum reps.',true);renderDraftBuilder();return;}
  renderDraftBuilder();
}
function resetRoutineDraft(){routineDraftDays=[];routineDraftExercises=[];editingRoutineId=null;$('#builderRoutineName').value='';$('#builderDayName').value='Day 1';$('#builderFocus').value='Full body';$('#builderSets').value='3';$('#builderRepMin').value='8';$('#builderRepMax').value='12';$('#builderRest').value='90';renderDraftBuilder();}
function renderSavedRoutines(){
  const host=$('#savedRoutineList');if(!host)return;const templates=savedCustomRoutines();
  host.innerHTML=templates.length?templates.map(template=>`<article class="saved-routine-card"><div><strong>${escapeHtml(template.name)}</strong><small>${template.days.length} days · ${template.days.reduce((sum,day)=>sum+day.exercises.length,0)} exercises · updated ${dateLabel(template.updatedAt||template.createdAt)}</small></div><div class="builder-row-actions"><button class="button button-primary" type="button" data-saved-routine-action="use" data-id="${escapeHtml(template.id)}">Use</button><button class="button button-secondary" type="button" data-saved-routine-action="edit" data-id="${escapeHtml(template.id)}">Edit</button><button class="button button-quiet" type="button" data-saved-routine-action="delete" data-id="${escapeHtml(template.id)}">Delete</button></div></article>`).join(''):'<div class="empty-placeholder">No custom routines saved yet.</div>';
}
function addBuilderExercise(){
  const id=$('#builderExerciseSelect').value;const exercise=getExerciseLibrary(state.profile).find(item=>item.id===id);
  if(!exercise){toast('No available exercise matches your current equipment and injury filters.',true);return;}
  const sets=Number($('#builderSets').value),repsMin=Number($('#builderRepMin').value),repsMax=Number($('#builderRepMax').value),restSec=Number($('#builderRest').value);
  if(!Number.isInteger(sets)||sets<1||sets>10||!Number.isInteger(repsMin)||!Number.isInteger(repsMax)||repsMin<1||repsMax<repsMin||repsMax>50||!Number.isInteger(restSec)||restSec<15||restSec>600){toast('Check sets, rep range and rest time.',true);return;}
  routineDraftExercises.push({...exercise,sets,repsMin,repsMax,restSec,warmupSets:0,supersetGroup:'',targetWeightKg:0,progressionNote:'Choose a controlled load that leaves repetitions in reserve.'});renderDraftBuilder();
}
function addBuilderDay(){
  const name=$('#builderDayName').value.trim()||`Day ${routineDraftDays.length+1}`;
  if(!routineDraftExercises.length){toast('Add at least one movement before adding this day.',true);return;}
  routineDraftDays.push({id:crypto.randomUUID(),name,focus:$('#builderFocus').value,exercises:routineDraftExercises.map(ex=>({...ex,avoid:[...(ex.avoid||[])]}))});
  routineDraftExercises=[];$('#builderDayName').value=`Day ${routineDraftDays.length+1}`;renderDraftBuilder();
}
function saveCustomRoutine(){
  const name=$('#builderRoutineName').value.trim();
  if(routineDraftExercises.length){toast('Add your current movements to a day before saving.',true);return;}
  if(!name||!routineDraftDays.length){toast('Enter a routine name and add at least one training day.',true);return;}
  ensureRoutineContainer();
  const template={id:editingRoutineId||crypto.randomUUID(),name,createdAt:savedCustomRoutines().find(item=>item.id===editingRoutineId)?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString(),equipment:state.profile.equipment,days:routineDraftDays.map(day=>({...day,exercises:day.exercises.map(ex=>({...ex,avoid:[...(ex.avoid||[])]}))}))};
  const index=state.routines.customTemplates.findIndex(item=>item.id===template.id);
  if(index>=0)state.routines.customTemplates[index]=template;else state.routines.customTemplates.push(template);
  persist();renderSavedRoutines();resetRoutineDraft();toast('Custom routine saved on this device.');
}
function useCustomRoutine(id){
  const template=savedCustomRoutines().find(item=>item.id===id);if(!template)return;
  const allowedIds=new Set(getExerciseLibrary(state.profile).map(exercise=>exercise.id));
  const incompatible=(template.days||[]).flatMap(day=>day.exercises||[]).filter(exercise=>!allowedIds.has(exercise.id));
  if(incompatible.length){toast('This saved routine includes movements outside your current equipment or injury filters. Edit the routine or review your profile before using it.',true);return;}
  const customTemplates=savedCustomRoutines();
  state.routines={version:1,name:template.name,customTemplateId:template.id,generatedAt:template.updatedAt||template.createdAt,goal:state.profile.goal,experience:state.profile.experience,equipment:template.equipment||state.profile.equipment,days:template.days.length,issues:[...state.profile.issues],sessions:template.days.map((day,index)=>({...day,exercises:day.exercises.map(ex=>({...ex,warmupSets:Math.max(0,Math.min(4,Number(ex.warmupSets)||0)),supersetGroup:['A','B','C'].includes(ex.supersetGroup)?ex.supersetGroup:'',logs:[]}))})),weekSchedule:null,customTemplates};
  persist();renderPlan();renderOverview();navigate('plan');toast(`${template.name} is now your active training plan.`);
}
document.addEventListener('add-program',({detail})=>{
  if(state.routines?.sessions?.length&&!confirm(`Replace your current plan with “${detail.name}”? Workout history is kept.`))return;
  ensureRoutineContainer();
  state.routines.customTemplates=[...savedCustomRoutines().filter(item=>item.id!==detail.id),detail];
  persist();renderSavedRoutines();useCustomRoutine(detail.id);
});
function editCustomRoutine(id){
  const template=savedCustomRoutines().find(item=>item.id===id);if(!template)return;
  editingRoutineId=template.id;routineDraftDays=template.days.map(day=>({...day,exercises:day.exercises.map(ex=>({...ex,avoid:[...(ex.avoid||[])]}))}));routineDraftExercises=[];$('#builderRoutineName').value=template.name;$('#builderDayName').value=`Day ${routineDraftDays.length+1}`;renderDraftBuilder();$('#builderRoutineName').focus();
}
function editDraftDay(index){const day=routineDraftDays[index];if(!day)return;routineDraftDays.splice(index,1);routineDraftExercises=day.exercises.map(ex=>({...ex,avoid:[...(ex.avoid||[])]}));$('#builderDayName').value=day.name;$('#builderFocus').value=day.focus;renderDraftBuilder();}
function deleteCustomRoutine(id){
  const template=savedCustomRoutines().find(item=>item.id===id);if(!template||!confirm(`Delete the saved routine “${template.name}”?`))return;
  state.routines.customTemplates=savedCustomRoutines().filter(item=>item.id!==id);
  if(state.routines.customTemplateId===id){delete state.routines.customTemplateId;}
  persist();renderSavedRoutines();renderPlan();toast('Custom routine deleted.');
}
function handleRoutineBuilderClick(event){
  const target=event.target.closest('button');if(!target)return;
  if(target.id==='builderAddExerciseBtn')addBuilderExercise();
  if(target.id==='builderAddDayBtn')addBuilderDay();
  if(target.id==='builderSaveBtn')saveCustomRoutine();
  const exerciseMove=target.dataset.draftExerciseMove;if(exerciseMove){const index=Number(target.dataset.index),next=index+(exerciseMove==='up'?-1:1);if(next>=0&&next<routineDraftExercises.length){[routineDraftExercises[index],routineDraftExercises[next]]=[routineDraftExercises[next],routineDraftExercises[index]];renderDraftBuilder();}}
  if(target.dataset.draftExerciseRemove!==undefined){routineDraftExercises.splice(Number(target.dataset.draftExerciseRemove),1);renderDraftBuilder();}
  const dayMove=target.dataset.draftDayMove;if(dayMove){const index=Number(target.dataset.index),next=index+(dayMove==='up'?-1:1);if(next>=0&&next<routineDraftDays.length){[routineDraftDays[index],routineDraftDays[next]]=[routineDraftDays[next],routineDraftDays[index]];renderDraftBuilder();}}
  if(target.dataset.draftDayRemove!==undefined){routineDraftDays.splice(Number(target.dataset.draftDayRemove),1);renderDraftBuilder();}
  if(target.dataset.draftDayEdit!==undefined)editDraftDay(Number(target.dataset.draftDayEdit));
  const savedAction=target.dataset.savedRoutineAction;if(savedAction){const id=target.dataset.id;if(savedAction==='use')useCustomRoutine(id);if(savedAction==='edit')editCustomRoutine(id);if(savedAction==='delete')deleteCustomRoutine(id);}
}

function activeWeekSchedule(){const count=state.routines?.sessions?.length||0;return normalizeWeekSchedule(state.routines?.weekSchedule,count);}
function renderTrainingCalendar(){
  const editor=$('#weeklyScheduleEditor'),calendar=$('#trainingCalendar');if(!editor||!calendar)return;
  const sessions=state.routines?.sessions||[];if(!sessions.length){editor.innerHTML='<div class="empty-placeholder">Generate or activate a training plan to build a weekly schedule.</div>';calendar.innerHTML='';return;}
  const schedule=activeWeekSchedule();const availableIds=new Set(getExerciseLibrary(state.profile).map(item=>item.id));editor.innerHTML=WEEKDAY_LABELS.map((label,index)=>`<label class="schedule-day-control"><span>${label}</span><select data-weekday-schedule="${index}"><option value="-1" ${schedule[index]===-1?'selected':''}>Rest day</option>${sessions.map((day,dayIndex)=>`<option value="${dayIndex}" ${schedule[index]===dayIndex?'selected':''}>${escapeHtml(day.name)}</option>`).join('')}</select></label>`).join('');
  const week=buildCalendarWeek(sessions,schedule,new Date(),state.sessions.history);
  calendar.innerHTML=week.map(item=>{const day=item.day;const blocked=day&&(!day.exercises.length||day.exercises.some(ex=>!availableIds.has(ex.id)));const status=item.completed?' · completed':item.isPast?' · make-up day':'';return `<article class="calendar-day-card ${day?'calendar-training':'calendar-rest'}"><div><small>${item.label.toUpperCase()} · ${item.date.toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small><strong>${day?escapeHtml(day.name):'Recovery / rest day'}</strong><span>${day?`${day.exercises.length} movements${status}`:'No workout assigned'}</span></div>${day&&!blocked?`<button class="button ${item.completed?'button-quiet':'button-secondary'}" type="button" data-calendar-start="${item.dayIndex}" data-calendar-date="${item.dateKey}">${item.completed?'Repeat':item.isPast?'Make up':'Start'} ↗</button>`:day?'<span class="rest-label">REVIEW PLAN</span>':'<span class="rest-label">REST</span>'}</article>`;}).join('');
}
function saveWeeklySchedule(){
  if(!state.routines?.sessions?.length){toast('Generate or activate a training plan first.',true);return;}
  const values=$$('[data-weekday-schedule]').map(field=>{const value=Number(field.value);return Number.isInteger(value)&&value>=0&&value<state.routines.sessions.length?value:-1;});
  if(values.length!==7){toast('The weekly schedule could not be read.',true);return;}
  state.routines.weekSchedule=values;persist();renderTrainingCalendar();toast('Reusable weekly schedule saved on this device.');
}
function applyPlanExerciseChange(field){
  const [dayIndex,exerciseIndex]=field.dataset.planSubstitute.split(':').map(Number);const day=state.routines?.sessions?.[dayIndex];const current=day?.exercises?.[exerciseIndex];const replacement=getExerciseLibrary(state.profile).find(item=>item.id===field.value);if(!current||!replacement)return;
  day.exercises[exerciseIndex]={...replacement,sets:current.sets,repsMin:current.repsMin,repsMax:current.repsMax,restSec:current.restSec,warmupSets:Number(current.warmupSets)||0,supersetGroup:current.supersetGroup||'',targetWeightKg:current.targetWeightKg||0,progressionNote:'Swapped in. Check it feels right.'};persist();renderPlan();toast(`${replacement.name} replaced the previous movement.`);
}
function applyPlanSetOptions(field,key){
  const [dayIndex,exerciseIndex]=field.dataset[key].split(':').map(Number);const exercise=state.routines?.sessions?.[dayIndex]?.exercises?.[exerciseIndex];if(!exercise)return;
  if(key==='planWarmup')exercise.warmupSets=Math.max(0,Math.min(4,Number(field.value)||0));
  else exercise.supersetGroup=['A','B','C'].includes(field.value)?field.value:'';
  persist();renderPlan();toast('Exercise set options saved.');
}

// Note carries over from the last session; swapping is offered until a set is logged.
function workoutTools(ex,index){
  const note=ex.note??[...state.sessions.history].reverse().flatMap(s=>s.exercises).find(e=>e.id===ex.id&&e.note!==undefined)?.note??'';
  const swaps=ex.logs.length?[]:getExerciseSubstitutions(ex.id,state.profile).filter(s=>!state.sessions.active.exercises.some(e=>e.id===s.id)).sort((a,b)=>Number((state.settings.favorites||[]).includes(b.id))-Number((state.settings.favorites||[]).includes(a.id)));
  return `<details class="workout-tools"><summary>${swaps.length?'Notes and swap':'Notes'}${note?' ✓':''}</summary><label>Notes<input data-note="${index}" maxlength="200" value="${escapeHtml(note)}" placeholder="Seat height, grip, how it felt"></label>${swaps.length?`<label>Swap exercise<select data-swap="${index}"><option value="">Keep this one</option>${swaps.map(s=>`<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select></label>`:''}<label class="rest-field">Rest (seconds) <input type="number" min="15" max="600" step="15" value="${ex.restSec||state.settings.restSeconds}" data-rest="${index}"></label></details>`;
}
document.addEventListener('input',({target})=>{
  const ex=state.sessions.active?.exercises[target.dataset?.note];if(!ex)return;ex.note=target.value;persist();
});
document.addEventListener('change',({target})=>{
  const i=target.dataset?.swap,ex=state.sessions.active?.exercises[i];if(!ex||!target.value||ex.logs.length)return;
  const next=getExerciseSubstitutions(ex.id,state.profile).find(s=>s.id===target.value);if(!next)return;
  const {sets,repsMin,repsMax,restSec,warmupSets,supersetGroup}=ex;
  state.sessions.active.exercises[i]={...next,sets,repsMin,repsMax,restSec,warmupSets,supersetGroup,targetWeightKg:0,logs:[]};
  persist();renderWorkout();toast(`Swapped to ${next.name} for this workout.`);
});
document.addEventListener('click',({target})=>{
  const same=target.closest('[data-same]');if(!same)return;const row=same.closest('.set-line');
  for(const field of ['weight','reps']){const input=row.querySelector(`[data-field="${field}"]`);if(input)input.value=same.dataset[field];}
});
function renderWorkout(){queueMicrotask(showPain);
  keepAwake();const container=$('#workoutContent');const active=state.sessions.active;const unit=weightUnit();
  if(!active){container.innerHTML='<div class="panel empty-state"><span>↗</span><h2>No active session.</h2><p>Start a session from your training plan or overview when you are ready.</p><button class="button button-primary" data-view="plan">View training plan</button></div>';$('#restDock').style.display='none';return;}
  $('#restDock').style.display='flex';const completed=active.exercises.reduce((sum,ex)=>sum+ex.logs.length,0);const expected=active.exercises.reduce((sum,ex)=>sum+(Number(ex.warmupSets)||0)+ex.sets,0);const percent=expected?Math.min(100,completed/expected*100):0;
  container.innerHTML=`<div class="workout-top"><button type="button" class="button button-primary" data-finish>Finish</button><button class="button button-secondary" id="cancelWorkoutBtn">Discard workout</button></div><div class="workout-session-head"><div><div class="panel-kicker">${dateLabel(active.startedAt).toUpperCase()} · ${escapeHtml(String(active.focus||'').toUpperCase())}</div><h2>${escapeHtml(active.routineName)}</h2><span class="subtle-label">${completed} / ${expected} PLANNED SETS LOGGED</span></div><span class="day-tag">IN PROGRESS</span></div><div class="workout-progress"><span style="width:${percent}%"></span></div>${active.exercises.map((ex,index)=>{const warmups=Math.max(0,Math.min(4,Number(ex.warmupSets)||0));const planned=warmups+ex.sets;const dropCount=ex.logs.filter(log=>log.kind==='drop').length;const canAddDrop=dropCount<2;const previous=lastSets(state.sessions.history,ex.id);const best=bestSet(state.sessions.history,ex.id);const show=l=>`${fmt(weightToDisplay(l.weight))} ${unit} × ${l.reps}`;const partner=ex.supersetGroup?active.exercises.find((item,itemIndex)=>itemIndex!==index&&item.supersetGroup===ex.supersetGroup):null;return `<article class="panel workout-exercise"><div class="workout-exercise-head"><div><h3>${index+1}. ${escapeHtml(ex.name)}</h3><button type="button" class="button button-secondary guide-open" data-guide="${escapeHtml(ex.name)}">How to do it</button>${workoutTools(ex,index)}<p>${escapeHtml(ex.muscle)} · ${ex.sets} working sets × ${ex.repsMin}–${ex.repsMax} reps </p>${best?`<p class="last-set">Best so far: ${show(best)}</p>`:''}${warmups?`<span class="set-kind-pill warmup-pill">${warmups} WARM-UP SET${warmups===1?'':'S'} FIRST</span>`:''}${ex.supersetGroup?`<span class="set-kind-pill superset-pill">SUPERSET ${ex.supersetGroup}${partner?` · pair with ${escapeHtml(partner.name)}`:''}</span>`:''}</div><span class="exercise-badge">${ex.logs.length}/${planned} SETS</span></div><div class="set-list"><div class="set-head"><span>Set</span><span>${unit}</span><span>Reps</span></div>${Array.from({length:ex.logs.length+Math.max(planned-ex.logs.filter(l=>l.kind!=='drop').length,canAddDrop?1:0)},(_,setIndex)=>{const log=ex.logs[setIndex];const expectedKind=log?'':upcomingKind(ex,setIndex-ex.logs.length);const warmupPercent=[0.4,0.55,0.7,0.8][setIndex]||0.4;const defaultWeight=expectedKind==='warmup'?(Number(ex.targetWeightKg)||0)*warmupPercent:expectedKind==='drop'?(Number(ex.targetWeightKg)||0)*0.75:(ex.logs.filter(l=>l.kind!=='warmup').at(-1)?.weight||Number(ex.targetWeightKg)||(state.sessions.active?.returnStage||ex.fromPain?0:previous[0]?.weight)||0);const typed=expectedKind==='working'&&ex.logs.some(l=>l.kind!=='warmup');const suggested=typed?defaultWeight:loadable(defaultWeight,previous[0]?.weight,ex,state.settings);const before=expectedKind==='working'&&!state.sessions.active?.returnStage?previous[Math.max(0,setIndex-warmups)]:null;return log?`<div class="set-line set-line-done"><span class="set-number">${setIndex+1}</span><span class="set-done"><b>${String(log.kind||'working').toUpperCase()}</b> · ✓ ${fmt(weightToDisplay(log.weight))} ${unit} × ${log.reps}${log.pain?' · pain flagged':''}${isRecord(state.sessions.history,ex,setIndex)?' <span class="pr-flame" aria-hidden="true">🔥</span> <b>Personal best</b>':''}</span>${setButtons('',index,setIndex)}</div>`:`<div class="set-line set-open"><span class="set-number">${expectedKind==='warmup'?'W':expectedKind==='drop'?'D':setIndex+1}</span><input type="number" inputmode="decimal" min="0" step="0.1" data-field="weight" data-exercise="${index}" aria-label="Weight (${unit}), set ${setIndex+1}" value="${suggested?fmt(weightToDisplay(suggested)):''}" placeholder="0"><input type="number" inputmode="numeric" min="1" max="100" step="1" data-field="reps" data-exercise="${index}" aria-label="Reps, set ${setIndex+1}" value="${expectedKind==='warmup'?([8,5,3,2][setIndex]||8):ex.stepUp?ex.repsMin:repPlan(ex,state.sessions.history)?.target??ex.repsMax}"><button type="button" class="button button-primary set-check" data-action="log-set" data-exercise="${index}" data-kind="${expectedKind}" aria-label="Log ${expectedKind} set ${setIndex+1}">✓</button>${(last=>last&&expectedKind!=='warmup'?`<button type="button" class="set-last" data-same data-weight="${weightToDisplay(last.weight)}" data-reps="${last.reps}">Last: ${show(last)}</button>`:'')(ex.logs.filter(l=>l.kind!=='warmup').at(-1)||before)}</div>`;}).join('')}</div>${ex.logs.some(log=>log.pain)?'<div class="pain-inline">You logged pain here. Skip it if it hurts.</div>':''}<div class="muted" style="font-size:12px;margin-top:9px">${escapeHtml(ex.progressionNote||'Use controlled technique and leave reps in reserve.')}</div></article>`;}).join('')}<div class="workout-actions"><button class="button button-primary" id="finishWorkoutBtn">Finish session ✓</button></div>`;
}
function setButtons(session,exercise,set){return ['edit','delete'].map(act=>`<button type="button" class="button button-quiet" data-set-act="${act}" data-session="${escapeHtml(session)}" data-x="${exercise}" data-i="${set}" aria-label="${act} set ${set+1}">${act==='edit'?'Edit':'Delete'}</button>`).join('');}
function renderWorkoutHistory(){
  const all=[...state.sessions.history].reverse();
  $('#workoutHistory').innerHTML=(all.slice(0,historyLimit).map(s=>`<details data-id="${escapeHtml(s.id)}"${s.id===openSession?' open':''}><summary>${dateLabel(s.finishedAt||s.startedAt)} · ${escapeHtml(s.routineName)}</summary>${s.exercises.map((ex,x)=>ex.logs.length?`<h3>${escapeHtml(ex.name)}</h3>${ex.logs.map((log,i)=>`<div class="history-set"><span>${log.kind||'working'}: ${fmt(weightToDisplay(log.weight))} ${weightUnit()} × ${log.reps}, RPE ${log.rpe}${log.pain?', pain':''}</span>${setButtons(s.id,x,i)}</div>`).join('')}`:'').join('')}<button type="button" class="button button-danger" data-set-act="workout" data-session="${escapeHtml(s.id)}">Delete workout</button></details>`).join('')||'<div class="empty-placeholder">Finished workouts appear here.</div>')+(all.length>historyLimit?'<button type="button" class="button button-quiet" data-set-act="more">Show older</button>':'');
}
function changeSet(button){
  const {setAct:act,session:id,x,i}=button.dataset;
  if(act==='more'){historyLimit+=20;renderWorkoutHistory();return;}
  const session=id?state.sessions.history.find(s=>s.id===id):state.sessions.active;if(!session)return;
  openSession=id;
  const done=()=>{persist();if(id)renderProgress();else renderWorkout();renderOverview();};
  const drop=()=>{state.sessions.history=state.sessions.history.filter(s=>s!==session);};
  if(act==='workout'){if(confirm('Delete this whole workout from history?')){drop();done();}return;}
  const log=session.exercises[x]?.logs[i];if(!log)return;
  if(act==='delete'){if(!confirm('Delete this set? A finished workout with no sets left is removed.'))return;if(!deleteSet(session,Number(x),Number(i))&&id)drop();done();return;}
  const shown=fmtInput(weightToDisplay(log.weight));
  editSetDialog(log,weightUnit(),shown,values=>{const {weight,...rest}=values;Object.assign(log,rest);if(weight!==shown)log.weight=weightFromDisplay(weight);done();});
}
const fmtInput=value=>Math.round(Number(value)*100)/100;
function adjustRest(delta){if(!restInterval)return;restEndsAt+=delta*1000;restSeconds=Math.max(0,Math.ceil((restEndsAt-Date.now())/1000));updateRestLabel();}
function renderNutritionInputs(){$('#proteinPerKg').value=state.settings.energy?.proteinPerKg??'';$('#calorieAdjust').value=state.settings.energy?.adjustment??'';}
function renderNutrition() {renderNutritionInputs();
  const values=calculateEnergy(state.profile,state.settings.energy);if(!values){['bmrValue','tdeeValue','calorieTargetValue','proteinTargetValue','proteinRange'].forEach(id=>$('#'+id).textContent='n/a');return;}
  $('#bmrValue').textContent=fmt(values.bmr);$('#tdeeValue').textContent=fmt(values.tdee);$('#calorieTargetValue').textContent=fmt(values.calories);$('#proteinTargetValue').textContent=fmt(values.protein);{const grams=parseInt($('#proteinTargetValue').textContent,10);$('#proteinTargetValue').nextElementSibling.textContent=grams?`grams / day · about ${Math.round(grams/4)} at each of 4 meals`:'grams / day';}$('#proteinRange').textContent=`${values.proteinLow}–${values.proteinHigh} g`;
  const direction=values.adjustment<0?'a modest deficit':values.adjustment>0?'a modest surplus':'near estimated maintenance';$('#nutritionGuidance').textContent=`Your ${GOAL_LABELS[state.profile.goal]?.toLowerCase()||'fitness'} target is estimated at ${fmt(values.calories)} kcal/day (${direction}). Estimates only. Adjust as your weight trend changes.`;if(!bodyKnown())$('#nutritionGuidance').textContent='These are example numbers. Add your own age, height and weight in Profile.';
}
function todayKey(){const date=new Date();return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function mountSorenessInputs(){
  const host=$('#sorenessGrid');if(!host||host.dataset.ready==='true')return;
  host.innerHTML=RECOVERY_MUSCLES.map(muscle=>`<label class="soreness-row"><span>${muscle.label}</span><input type="range" min="0" max="10" step="1" value="0" name="soreness-${muscle.id}" data-soreness="${muscle.id}"><output data-soreness-value="${muscle.id}">0</output></label>`).join('');
  host.dataset.ready='true';
}
function hydrateReadinessForm(){
  mountSorenessInputs();
  const today=state.progress.readinessChecks.find(item=>item.dayKey===todayKey());
  const form=$('#readinessForm');if(!form)return;
  if(today){form.elements.sleepHours.value=today.sleepHours;form.elements.energy.value=today.energy;form.elements.stress.value=today.stress;}
  else {form.elements.sleepHours.value='7.5';form.elements.energy.value='3';form.elements.stress.value='3';}
  form.elements.pain.value=String(today?.pain??0);form.elements.painArea.value=today?.painArea||'';
  RECOVERY_MUSCLES.forEach(muscle=>{
    const input=form.querySelector(`[data-soreness="${muscle.id}"]`);const output=form.querySelector(`[data-soreness-value="${muscle.id}"]`);
    const value=today?.soreness?.[muscle.id] ?? 0;input.value=String(value);output.value=String(value);
  });
}
function renderRecovery(){
  $('#painPanel').innerHTML=painPanel(state.sessions.history,state.progress.readinessChecks);
  mountSorenessInputs();
  const checks=[...state.progress.readinessChecks].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const today=checks.find(item=>item.dayKey===todayKey());
  const summary=$('#readinessSummary');
  const pain=recentPainFlag([...state.sessions.history,...(state.sessions.active?[state.sessions.active]:[])]);
  if(today){
    const report=calculateReadiness(today);
    summary.innerHTML=`<div class="readiness-score-wrap"><div class="readiness-score"><strong>${report.score}</strong><span>/ 100</span></div><div class="readiness-status">${report.status}</div></div><div class="readiness-components"><div><span>Sleep</span><strong>${report.components.sleep}</strong></div><div><span>Energy</span><strong>${report.components.energy}</strong></div><div><span>Stress</span><strong>${report.components.stress}</strong></div><div><span>Soreness</span><strong>${report.components.soreness}</strong></div></div>${pain?'<div class="readiness-caution">You logged pain in the last 72 hours. Skip what hurts, whatever the score.</div>':''}`;
  }else{
    summary.innerHTML='<div class="empty-placeholder">No check-in saved today. Enter your sleep, energy, stress and soreness to see your score.</div>'+(pain?'<div class="readiness-caution">You logged pain in the last 72 hours. Skip what hurts, whatever the score.</div>':'');
  }
  $('#readinessHistory').innerHTML=checks.length?`<div class="readiness-history-title">RECENT CHECK-INS</div>${checks.slice(0,5).map(item=>{const score=calculateReadiness(item).score;return `<div class="readiness-history-row"><span>${dateLabel(item.date)}</span><strong>${score}/100</strong></div>`;}).join('')}`:'';
  const heatmap=buildRecoveryHeatmap(state.sessions.history,checks);
  $('#recoveryHeatmap').innerHTML=heatmap.map(item=>`<article class="recovery-muscle-card heat-${item.heatLevel}"><div class="recovery-muscle-top"><strong>${item.label}</strong><span class="heat-pill">${item.heatLevel==='quiet'?'QUIET':item.heatLevel.toUpperCase()}</span></div><div class="recovery-muscle-stats"><span>${item.sets7d} sets / 7d</span><span>${item.soreness===null?'Soreness n/a':`Soreness ${item.soreness}/10`}</span></div><small>${item.daysSinceLastTrained===null?'No logged session in 7 days':`Last trained ${item.daysSinceLastTrained===0?'today':`${item.daysSinceLastTrained}d ago`}`} · ${item.sorenessLabel}</small></article>`).join('');
}
function renderProgressionControls(){
  const style=$('#progressionStyleSelect');if(!style)return;
  style.value=state.settings.progressionStyle||'balanced';$('#effortCapSelect').value=String(state.settings.effortCap===7?7:8);
  const queued=Boolean(state.settings.deloadNext);$('#deloadNextButton').textContent=queued?'Cancel lighter week':'Schedule lighter week';$('#deloadStatus').textContent=queued?'A lighter session is queued for the next generated plan.':'No lighter week scheduled.';
  const fatigue=assessFatigueTrend(state.sessions.history);
  $('#progressionGuidance').textContent=fatigue.message+(fatigue.repeatedHighEffort&&!queued?' You can schedule a lighter next plan above.':'');
  $('#progressionGuidance').classList.toggle('progression-warning',fatigue.repeatedHighEffort||fatigue.painReported);
}
const todaysCheckin=()=>state.progress.readinessChecks.find(item=>item.dayKey===todayKey());
const todaysLog=()=>state.progress.weightLogs.find(row=>new Date(row.date).toDateString()===new Date().toDateString());
// Collapse a card once it is saved for today; leave the user's own open or close alone after that.
function renderTodayCards(){
  for(const [id,done] of [['todayCheckin',Boolean(todaysCheckin())],['todayLog',Boolean(todaysLog())]]){
    const card=document.getElementById(id);card.querySelector('.done-badge').hidden=!done;
    if(card.dataset.done!==String(done)){card.open=!done;card.dataset.done=String(done);}
  }
  const row=todaysLog(),form=$('#progressForm');
  if(row&&!form.contains(document.activeElement))for(const [name,value] of Object.entries({weight:row.weight&&weightToDisplay(row.weight),waist:row.waist&&lengthToDisplay(row.waist),chest:row.chest&&lengthToDisplay(row.chest),arm:row.arm&&lengthToDisplay(row.arm),notes:row.notes})){
    const input=form.elements.namedItem(name);if(input)input.value=value?(typeof value==='number'?Math.round(value*10)/10:value):'';
  }
}
function nextPlan(){return nextUp(state.routines?.sessions,state.routines?.weekSchedule,state.sessions.history);}
function renderCheckinFlag(){
  const box=$('#checkinNotice'),active=state.sessions.active,check=todaysCheckin(),next=nextPlan()?.day;
  let flag=active?.checkin;
  if(!active&&check&&next){
    const status=assessCheckin(check),{changes}=adaptDay(next,status,id=>getExerciseSubstitutions(id,state.profile));
    if(status.level==='rest'||changes.length)flag={level:status.level,reasons:status.reasons,changes};
  }
  box.innerHTML=flag?flagHtml(flag):'';
  $('#startWorkoutBtn').hidden=!active&&flag?.level==='rest';
}
function saveReadinessCheckin(){
  const form=$('#readinessForm');const data=new FormData(form);const soreness=Object.fromEntries(RECOVERY_MUSCLES.map(muscle=>[muscle.id,Number(data.get(`soreness-${muscle.id}`)||0)]));
  const sleepHours=Number(data.get('sleepHours')),energy=Number(data.get('energy')),stress=Number(data.get('stress'));
  if(!Number.isFinite(sleepHours)||sleepHours<0||sleepHours>12){toast('Enter sleep between 0 and 12 hours.',true);return;}
  const now=new Date();const record={dayKey:todayKey(),date:now.toISOString(),sleepHours,energy,stress,soreness,pain:Number(data.get('pain')||0),painArea:String(data.get('painArea')||'')};
  const index=state.progress.readinessChecks.findIndex(item=>item.dayKey===record.dayKey);
  if(index>=0)state.progress.readinessChecks[index]=record;else state.progress.readinessChecks.push(record);
  
  persist();renderRecovery();renderOverview();$('#todayCheckin').open=false;toast('Check-in saved.');
}
function renderRecords(){
  const records=allRecords(state.sessions.history),weeks=weekStreak(state.sessions.history);
  $('#recordsPanel').innerHTML=`<h2>Records</h2><p>Streak: <strong>${weeks} week${weeks===1?'':'s'}</strong> in a row with a workout.</p>${records.length?`<ul class="records-list">${records.map(r=>`<li><strong>${escapeHtml(r.name)}</strong><span>${r.weight?`${fmt(weightToDisplay(r.weight))} ${weightUnit()} × `:''}${r.reps}${r.weight?'':' reps'}</span><small>${dateLabel(r.date)}</small></li>`).join('')}</ul>`:'<p class="muted">Finish a workout and your best sets appear here.</p>'}`;
}
function renderProgress() {
  renderRecords();
  const logs=[...state.progress.weightLogs].sort((a,b)=>b.date.localeCompare(a.date));$('#weightLogList').innerHTML=logs.length?logs.slice(0,12).map(row=>{const measures=[['Waist',row.waist],['Chest',row.chest],['Arm',row.arm]].filter(([,value])=>Number(value)>0).map(([label,value])=>`${label} ${fmt(lengthToDisplay(value))} ${lengthUnit()}`).join(' · ');return `<div class="weight-log-item"><div><strong>${row.weight?`${fmt(weightToDisplay(row.weight))} ${weightUnit()}`:'Check-in'}</strong><small>${dateLabel(row.date)}${row.notes?` · ${escapeHtml(row.notes)}`:''}</small></div><span>${measures}</span></div>`;}).join(''):'<div class="empty-placeholder">No check-ins recorded yet.</div>';
  renderWorkoutHistory();renderPhotoGallery();drawWeightChart();renderAnalytics();renderRecovery();renderProgressionControls();
}
function drawVolumeChart(weekly){
  const canvas=$('#volumeChart');if(!canvas)return;const rect=canvas.getBoundingClientRect();const ratio=window.devicePixelRatio||1;canvas.width=Math.max(1,Math.round(rect.width*ratio));canvas.height=Math.max(1,Math.round(170*ratio));const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);const width=rect.width,height=170;ctx.clearRect(0,0,width,height);
  const max=Math.max(4,...weekly.map(item=>item.sets));const gap=8;const barWidth=Math.max(10,(width-gap*(weekly.length+1))/weekly.length);
  weekly.forEach((item,index)=>{const x=gap+index*(barWidth+gap);const barHeight=(item.sets/max)*118;ctx.fillStyle=tone('--line');ctx.fillRect(x,20,barWidth,118);ctx.fillStyle=tone('--accent');if(item.sets)ctx.fillRect(x,138-barHeight,barWidth,barHeight);ctx.fillStyle=tone('--muted');ctx.font='9px system-ui';ctx.textAlign='center';ctx.fillText(String(item.sets),x+barWidth/2,Math.max(12,132-barHeight));ctx.fillStyle=tone('--muted');ctx.fillText(item.label,x+barWidth/2,157);});
}
function renderExerciseHistory(){
  const select=$('#exerciseHistorySelect');if(!select)return;const id=select.value;const rows=getExerciseHistory(state.sessions.history,id);const summary=$('#exerciseHistorySummary'),table=$('#exerciseHistoryTable');
  if(!id||!rows.length){summary.innerHTML='<div class="empty-placeholder">Log a completed session to begin an exercise history.</div>';table.innerHTML='';return;}
  const best=Math.max(...rows.map(row=>row.bestEstimated1RmKg));const totalSets=rows.reduce((sum,row)=>sum+row.sets,0);const last=rows.at(-1);
  summary.innerHTML=`<div class="history-stat"><strong>${rows.length}</strong><small>SESSIONS</small></div><div class="history-stat"><strong>${totalSets}</strong><small>SETS LOGGED</small></div><div class="history-stat"><strong>${best?fmt(weightToDisplay(best))+' '+weightUnit():'n/a'}</strong><small>BEST EST. 1RM</small></div><div class="history-stat"><strong>${fmt(weightToDisplay(last.bestLoadKg))} ${weightUnit()}</strong><small>LAST SESSION TOP LOAD</small></div>`;
  table.innerHTML=`<div class="history-table-scroll"><table><thead><tr><th>Date</th><th>Session</th><th>Sets</th><th>Top load</th><th>Est. 1RM</th><th>Avg. RPE</th></tr></thead><tbody>${rows.slice().reverse().map(row=>`<tr><td>${dateLabel(row.date)}</td><td>${escapeHtml(row.sessionName)}</td><td>${row.sets}</td><td>${fmt(weightToDisplay(row.bestLoadKg))} ${weightUnit()}</td><td>${row.bestEstimated1RmKg?`${fmt(weightToDisplay(row.bestEstimated1RmKg))} ${weightUnit()}`:'n/a'}</td><td>${fmt(row.averageRpe)}</td></tr>`).join('')}</tbody></table></div>`;
}
function renderAnalytics(){
  const report=buildTrainingAnalytics(state.sessions.history);$('#analyticsSessionCount').textContent=String(report.sessions30d);$('#analyticsSetCount').textContent=String(report.totalSets30d);$('#analyticsWorkVolume').textContent=`${fmt(weightToDisplay(report.estimatedVolume30dKg))} ${weightUnit()}·reps`;
  drawVolumeChart(report.weekly);
  const max=Math.max(1,...report.muscleVolume7d.map(item=>item.sets));
  $('#muscleVolumeList').innerHTML=report.muscleVolume7d.length?report.muscleVolume7d.map(item=>`<div class="muscle-volume-row"><div><strong>${escapeHtml(item.muscle)}</strong><small>${item.sets} sets · ${item.sessions} exercise entries</small></div><div class="muscle-volume-track"><span style="width:${Math.max(3,item.sets/max*100)}%"></span></div></div>`).join(''):'<div class="empty-placeholder">Muscle-group totals appear after you complete logged sessions.</div>';
  const select=$('#exerciseHistorySelect');const previous=select.value;
  select.innerHTML=report.exercises.length?report.exercises.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join(''):'<option value="">No logged exercises yet</option>';
  if(report.exercises.some(item=>item.id===previous))select.value=previous;
  renderExerciseHistory();
}

function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
async function renderPhotoGallery() {
  const gallery=$('#photoGallery');try{const photos=await getPhotos();gallery.innerHTML='';if(!photos.length){gallery.innerHTML='<div class="empty-placeholder">No photos saved yet.</div>';return;}photos.forEach(photo=>{const tile=document.createElement('article');tile.className='photo-tile';const img=document.createElement('img');const url=URL.createObjectURL(photo.blob);img.src=url;img.alt=photo.note||'Private progress photo';img.onload=()=>URL.revokeObjectURL(url);const meta=document.createElement('div');const title=document.createElement('strong');title.textContent=photo.note||'Progress photo';const date=document.createElement('small');date.textContent=dateLabel(photo.createdAt);const remove=document.createElement('button');remove.textContent='Remove photo';remove.addEventListener('click',async()=>{if(confirm('Delete this photo from this browser?')){await deletePhoto(photo.id);renderPhotoGallery();}});meta.append(title,date,remove);tile.append(img,meta);gallery.append(tile);});}catch(error){gallery.textContent=error.message;}}
function updateSidebarProfile(){const label=(state.profile.name||'Your profile').trim();$('#sidebarUserName').textContent=label;$('#profileBadge').textContent=label==='Your profile'?'U':label.slice(0,1).toUpperCase();}
// Stops the phone sleeping during a workout, where the browser allows it.
let wakeLock=null;
async function keepAwake(){
  try{
    if(!state.sessions.active){await wakeLock?.release();wakeLock=null;return;}
    if(document.visibilityState==='visible'&&(!wakeLock||wakeLock.released))wakeLock=await navigator.wakeLock?.request('screen');
  }catch{}
}
document.addEventListener('visibilitychange',keepAwake);
document.addEventListener('click',({target})=>{if(target.closest('[data-finish]'))finishWorkout();});
function showSummary(name,{minutes,sets,volume,records}){
  const dialog=document.body.appendChild(document.createElement('dialog'));dialog.className='guide-dialog';dialog.setAttribute('aria-label','Workout summary');
  dialog.innerHTML=`<h2>Workout saved</h2><p>${escapeHtml(name)} · ${minutes} min</p><p><strong>${sets}</strong> working sets · <strong>${fmt(weightToDisplay(volume))} ${weightUnit()}</strong> lifted</p>${records.length?`<h3><span class="pr-flame" aria-hidden="true">🔥</span> Personal bests</h3><ul>${records.map(r=>`<li>${escapeHtml(r.name)}: ${fmt(weightToDisplay(r.weight))} ${weightUnit()} × ${r.reps}</li>`).join('')}</ul>`:''}<form method="dialog"><button class="button button-primary">Done</button></form>`;
  dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();
}
function startWorkout(day,scheduledFor=null) {if(state.sessions.active){navigate('workout');return;}if(!day){toast('Generate a training plan first.',true);navigate('plan');return;}if(!Array.isArray(day.exercises)||!day.exercises.length){toast('This day has no movements available. Update your equipment or injury filters, then regenerate your plan.',true);navigate('plan');return;}const availableIds=new Set(getExerciseLibrary(state.profile).map(item=>item.id));if(day.exercises.some(ex=>!availableIds.has(ex.id))){toast('This session contains movements that do not match your current profile. Replace them or regenerate your plan first.',true);navigate('plan');return;}if(!todaysCheckin()){navigate('overview');const card=$('#todayCheckin');card.open=true;card.scrollIntoView({block:'start'});toast('Do today’s check-in first, then start your workout.');return;}const status=assessCheckin(todaysCheckin());if(status.level==='rest'){navigate('overview');toast('Rest day. Your check-in says to skip lifting today.',true);return;}const lighter=Boolean(state.routines?.block&&blockWeek(state.routines.block).lighter);const everything=getExerciseLibrary({equipmentInventory:['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight']});
  const safe=safeDay(day,state.profile.issues||[],state.sessions.history,everything,id=>getExerciseSubstitutions(id,state.profile));
  if(!safe.day.exercises.length){toast('Nothing in this workout passes your injury filters. Rest today or pick another day.',true);return;}
  day=safe.day;
  const adjusted=adaptDay(day,status,id=>getExerciseSubstitutions(id,state.profile));
  if(!adjusted.day.exercises.length){toast('Everything planned works a very sore muscle. Rest today or pick another day.',true);return;}
  day=adjusted.day;
  if(safe.swapped.length)toast(`Swapped for safety: ${safe.swapped.join(', ')}`);
  if(safe.removed.length)toast(`Left out for safety: ${safe.removed.join(', ')}`,true);
  const back=state.settings.returnPlan;state.sessions.active=applyReturn(makeActiveWorkout(lighter&&!back?lighten(day,state.sessions.history):day),back,state.sessions.history);if(lighter&&!back)state.sessions.active.lighter=true;if(adjusted.changes.length)state.sessions.active.checkin={level:status.level,reasons:status.reasons,changes:adjusted.changes};if(scheduledFor)state.sessions.active.scheduledFor=scheduledFor;persist();navigate('workout');toast(`${day.name} started. Your session is saved locally.`);renderOverview();}
function showReturn(){$('#returnPanel').innerHTML=returnPanel(state.settings.returnPlan,state.sessions.history,state.profile.issues);}
function showPain(){const s=state.sessions.active,box=$('#workoutContent');if(s?.checkin&&!box.querySelector('.checkin-flag'))box.insertAdjacentHTML('afterbegin',flagHtml(s.checkin));if(s)decorate(box,s);if(!s||box.querySelector('[data-pain-key]'))return;box.insertAdjacentHTML('afterbegin',painRow(s,'painBefore','Pain before'));const end=box.querySelector('[id*="inish"],[data-action*="inish"],[class*="inish"]');const row=painRow(s,'painAfter','Pain after');if(end)end.insertAdjacentHTML('beforebegin',row);else box.insertAdjacentHTML('beforeend',row);}
document.addEventListener('change',e=>{const key=e.target.dataset?.painKey,s=state.sessions.active;if(!key||!s)return;if(e.target.value==='')delete s[key];else s[key]=Number(e.target.value);persist();if(s[key]>=7)toast('7 or more: stop for today. Swelling or numbness: get it checked.',true);});
document.addEventListener('click',e=>{const act=e.target.closest?.('[data-return]')?.dataset.return;if(!act)return;const plan=state.settings.returnPlan,now=new Date().toISOString();
if(act==='start')state.settings.returnPlan={stage:0,startedAt:now,stageAt:now};
else if(act==='end'){if(!confirm('End the return plan and go back to usual loads?'))return;state.settings.returnPlan=null;}
else{if(!confirm('Is the pain back to normal since your last workout?'))return;state.settings.returnPlan=plan.stage<2?{...plan,stage:plan.stage+1,stageAt:now}:null;}
persist();showReturn();});
function logSet(index,button) {
  const active=state.sessions.active;const ex=active?.exercises[index];if(!ex)return;const card=button.closest('.set-line');const enteredWeight=Number($(`[data-field="weight"][data-exercise="${index}"]`,card)?.value||0);const weight=weightFromDisplay(enteredWeight);const reps=Number($(`[data-field="reps"][data-exercise="${index}"]`,card)?.value||0);const rpe=Number($(`[data-field="rpe"][data-exercise="${index}"]`,card)?.value||8);
  if(!Number.isFinite(weight)||weight<0||!Number.isInteger(reps)||reps<1){toast('Enter a valid weight and rep count.',true);return;}
  const pain=$(`[data-field="pain"][data-exercise="${index}"]`,card)?.value==='yes';const warmups=Math.max(0,Math.min(4,Number(ex.warmupSets)||0));const planned=warmups+ex.sets;const setIndex=ex.logs.length;const kind=upcomingKind(ex,0);
  ex.logs.push({weight,reps,rpe,pain,kind,loggedAt:new Date().toISOString()});persist();renderWorkout();renderOverview();
  $('#srStatus').textContent=`Set ${ex.logs.length} logged for ${ex.name}.`;
  if(pain){stopExercise(ex);persist();renderWorkout();stopRest();toast('Pain noted. Choose where it hurts below.',true);}
  else if(ex.supersetGroup){const partner=active.exercises.find((item,itemIndex)=>itemIndex!==index&&item.supersetGroup===ex.supersetGroup&&item.logs.length<ex.logs.length);if(partner){stopRest();toast(`Superset ${ex.supersetGroup}: continue with ${partner.name}, then rest.`,false);}else{startRest(ex.restSec||state.settings.restSeconds);toast('Superset round complete. Rest timer started.');}}
  else{startRest(ex.restSec||state.settings.restSeconds);toast(`${kind==='warmup'?'Warm-up':kind==='drop'?'Drop':'Working'} set logged. Rest timer started.`);}
  if(isRecord(state.sessions.history,ex,ex.logs.length-1))toast('🔥 New personal best!');
}
function finishWorkout(){const active=state.sessions.active;if(!active)return;const workingLogs=active.exercises.flatMap(ex=>ex.logs||[]).filter(log=>log.kind!=='warmup');if(!workingLogs.length){toast('Log at least one working or drop set before finishing.',true);return;}active.finishedAt=new Date().toISOString();const summary=sessionSummary(state.sessions.history,active);state.settings.returnPlan=stepBack(state.settings.returnPlan,active);state.sessions.history.push(active);navigator.storage?.persist?.();state.sessions.active=null;persist();stopRest();$('#painPanel').innerHTML=painPanel(state.sessions.history,state.progress.readinessChecks);navigate('overview');showSummary(active.routineName,summary);}
function cancelWorkout(){if(!confirm('Discard this workout? Its logged sets are deleted and it will not count as completed.'))return;state.sessions.active=null;persist();stopRest();navigate('overview');}
function startRest(seconds=90){stopRest();restSeconds=Math.max(0,Number(seconds)||90);$('#restDock').classList.add('resting');updateRestLabel();restEndsAt=Date.now()+restSeconds*1000;restInterval=setInterval(()=>{restSeconds=Math.max(0,Math.ceil((restEndsAt-Date.now())/1000));updateRestLabel();if(!restSeconds){stopRest();notifyRestComplete();}},250);}
function updateRestLabel(){const minutes=String(Math.floor(restSeconds/60)).padStart(2,'0');const seconds=String(restSeconds%60).padStart(2,'0');$('#restTimerLabel').textContent=`${minutes}:${seconds}`;}
function stopRest(){$('#restDock')?.classList.remove('resting');if(restInterval)clearInterval(restInterval);restInterval=null;}
function notifyRestComplete(){$('#restTimerLabel').textContent='READY';try{if('vibrate'in navigator)navigator.vibrate([150,80,150]);const audio=audioContext;if(audio){const oscillator=audio.createOscillator();const gain=audio.createGain();oscillator.connect(gain);gain.connect(audio.destination);oscillator.frequency.value=660;gain.gain.value=.035;oscillator.start();oscillator.stop(audio.currentTime+.18);}}catch{}toast('Rest complete. Next set when ready.');}
function exportJson(){return getPhotos().then(async photos=>{const photoData=await Promise.all(photos.map(async photo=>({id:photo.id,createdAt:photo.createdAt,note:photo.note,dataUrl:await blobToDataUrl(photo.blob)})));const backup={app:'Fitness',version:APP_VERSION,exportedAt:new Date().toISOString(),state,photos:photoData};const blob=new Blob([JSON.stringify(await sealBackup(backup),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`fitness-backup-${isoDay(new Date())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#backupStatus').textContent='Backup downloaded. Keep the JSON file somewhere private.';});}
async function importJson(file){const data=await openBackup(JSON.parse(await file.text()));if(!confirm('Import this backup and replace the current data on this device?'))return;const incoming=data.state;state={profile:{...structuredClone(DEFAULT_STATE.profile),...incoming.profile,equipmentInventory:Array.isArray(incoming.profile.equipmentInventory)?[...new Set(incoming.profile.equipmentInventory.filter(id=>EQUIPMENT_ITEMS.some(item=>item.id===id)))]:[...(EQUIPMENT_PRESETS[incoming.profile.equipment]||EQUIPMENT_PRESETS.gym)],issues:Array.isArray(incoming.profile.issues)?incoming.profile.issues:[]},routines:incoming.routines??null,sessions:{...structuredClone(DEFAULT_STATE.sessions),...incoming.sessions,history:Array.isArray(incoming.sessions.history)?incoming.sessions.history:[]},progress:{...structuredClone(DEFAULT_STATE.progress),...incoming.progress,weightLogs:Array.isArray(incoming.progress?.weightLogs)?incoming.progress.weightLogs:[],measurements:Array.isArray(incoming.progress?.measurements)?incoming.progress.measurements:[],readinessChecks:Array.isArray(incoming.progress?.readinessChecks)?incoming.progress.readinessChecks:[]},settings:{...structuredClone(DEFAULT_STATE.settings),...incoming.settings,unit:incoming.settings?.unit==='lb'?'lb':'kg',progressionStyle:['balanced','hypertrophy','conservative'].includes(incoming.settings?.progressionStyle)?incoming.settings.progressionStyle:'balanced',effortCap:Number(incoming.settings?.effortCap)===7?7:8,deloadNext:Boolean(incoming.settings?.deloadNext)}};persist();await clearPhotos();for(const photo of (Array.isArray(data.photos)?data.photos:[])){if(photo.dataUrl)await savePhoto({id:photo.id||crypto.randomUUID(),createdAt:photo.createdAt||new Date().toISOString(),note:String(photo.note||''),blob:dataUrlToBlob(photo.dataUrl)});}hydrateProfileForm();updateSidebarProfile();refreshExercisePicker();renderDraftBuilder();hydrateReadinessForm();renderOverview();renderNutrition();renderPlan();renderProgress();navigate('overview');$('#backupStatus').textContent='Backup restored successfully.';toast('Backup restored on this device.');}
async function resetAll(){if(!confirm('Permanently delete this app\'s saved data and progress photos from this browser? Export a backup first if needed.'))return;clearState();await clearPhotos();state=structuredClone(DEFAULT_STATE);persist();routineDraftDays=[];routineDraftExercises=[];editingRoutineId=null;hydrateProfileForm();updateSidebarProfile();refreshExercisePicker();renderDraftBuilder();hydrateReadinessForm();renderProgressionControls();renderOverview();renderPlan();renderNutrition();renderProgress();navigate('overview');$('#backupStatus').textContent='Local data reset completed.';toast('Local workspace reset.');}

function bindEvents(){
  $('#navList').addEventListener('click',event=>{const button=event.target.closest('[data-view]');if(button)navigate(button.dataset.view);});
  initRestDay({get state(){return state;},persist,toast,isRestDay:()=>Boolean(nextPlan()?.rest)});
  initSession({get state(){return state;},persist,render:renderWorkout});
  document.addEventListener('click',event=>{const nav=event.target.closest('[data-view]');if(nav&&!nav.closest('#navList'))navigate(nav.dataset.view);const start=event.target.closest('.start-day');if(start){const day=state.routines?.sessions?.[Number(start.dataset.dayIndex)];if(day){const prior=state.sessions.active;startWorkout({...day,dayIndex:Number(start.dataset.dayIndex)});}}const log=event.target.closest('[data-action="log-set"]');if(log)logSet(Number(log.dataset.exercise),log);const scheduled=event.target.closest('[data-calendar-start]');if(scheduled){const index=Number(scheduled.dataset.calendarStart);const day=state.routines?.sessions?.[index];if(day)startWorkout({...day,dayIndex:index},scheduled.dataset.calendarDate);}});
  $('#readinessForm').addEventListener('submit',event=>{event.preventDefault();saveReadinessCheckin();});
  $('#sorenessGrid').addEventListener('input',event=>{const id=event.target.dataset.soreness;if(id)$('#sorenessGrid').querySelector(`[data-soreness-value="${id}"]`).value=event.target.value;});
  $('#progressionStyleSelect').addEventListener('change',event=>{state.settings.progressionStyle=event.target.value;persist();renderProgressionControls();toast('Progression preference saved.');});
  $('#effortCapSelect').addEventListener('change',event=>{state.settings.effortCap=Number(event.target.value)===7?7:8;persist();renderProgressionControls();toast('Effort cap saved.');});
  $('#deloadNextButton').addEventListener('click',()=>{state.settings.deloadNext=!state.settings.deloadNext;persist();renderProgressionControls();toast(state.settings.deloadNext?'A lighter next plan is scheduled.':'Lighter week schedule cancelled.');});
  $('#profileForm').addEventListener('change',event=>{if(event.target.id==='unitSystemSelect'){changeUnitSystem(event.target.value);return;}readProfileForm();if(['age','height','heightCm','weightKg','targetWeightKg'].includes(event.target.name))state.settings.bodyConfirmed=true;if(event.target.name==='equipment'){state.profile.equipmentInventory=[...(EQUIPMENT_PRESETS[state.profile.equipment]||EQUIPMENT_PRESETS.gym)];persist();hydrateProfileForm();}refreshExercisePicker();renderDraftBuilder();if(currentView==='plan')renderPlan();});$('#profileForm').addEventListener('input',event=>{if(event.target.matches('input[type="number"]'))readProfileForm();});
  $('#customBuilderPanel')?.addEventListener('click',handleRoutineBuilderClick);
  $('#customBuilderPanel')?.addEventListener('change',handleRoutineBuilderChange);
  $('#routineDays')?.addEventListener('change',event=>{const target=event.target;if(target.matches('[data-plan-substitute]'))applyPlanExerciseChange(target);else if(target.matches('[data-plan-warmup]'))applyPlanSetOptions(target,'planWarmup');else if(target.matches('[data-plan-superset]'))applyPlanSetOptions(target,'planSuperset');});
  $('#saveWeeklyScheduleBtn')?.addEventListener('click',saveWeeklySchedule);
  $('#exerciseHistorySelect')?.addEventListener('change',renderExerciseHistory);
  const generate=async()=>{if(!state.profile.equipmentInventory?.length){toast('Select at least one available item in My profile. Bodyweight / floor space is valid equipment.',true);navigate('profile');return;}if(!getExerciseLibrary(state.profile).length){toast('No movements match your current equipment and injury filters. Review them in My profile.',true);navigate('profile');return;}if(state.profile.issues.includes('cardio'))toast('Heart or blood pressure filter is on. Keep it easy and check with a doctor before hard cardio.',true);const templates=savedCustomRoutines();const plan=await progressTask('Adapting exercise selection and progression…',()=>generateRoutine(state.profile,state.sessions,state.settings));state.settings.deloadNext=false;state.routines={...plan,customTemplates:templates,weekSchedule:null};persist();renderProgressionControls();renderPlan();renderOverview();toast('Training plan recalculated from your profile and recent logs.');navigate('plan');};
  $('#generatePlanBtn').addEventListener('click',generate);$('#generateRoutineBtn').addEventListener('click',generate);$('#startWorkoutBtn').addEventListener('click',()=>state.sessions.active?navigate('workout'):!state.routines?.sessions?.length?openSetup():startWorkout(nextPlan()?{...nextPlan().day,dayIndex:nextPlan().index}:null));
  $('#finishWorkoutBtn')?.addEventListener('click',finishWorkout);$('#cancelWorkoutBtn')?.addEventListener('click',cancelWorkout);
  $('#workoutContent').addEventListener('click',event=>{if(event.target.id==='finishWorkoutBtn')finishWorkout();if(event.target.id==='cancelWorkoutBtn')cancelWorkout();});
  $('#startRestBtn').addEventListener('click',()=>startRest(clampRest(state.settings.restSeconds)));$('#skipRestBtn').addEventListener('click',()=>{stopRest();restSeconds=0;updateRestLabel();});
  $('#energyForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const result=estimateWorkoutCalories(state.profile.weightKg,data.get('met'),data.get('duration'),data.get('intensity'));$('#sessionCalories').textContent=result?fmt(result):'n/a';});
  const updateToolUnits=()=>{const warmupUnit=$('#warmupForm').elements.unit.value;$('#warmupUnitLabel').textContent=warmupUnit;const plateUnit=$('#plateForm').elements.set.value==='lb'?'lb':'kg';$('#plateTargetUnitLabel').textContent=plateUnit;$('#plateBarUnitLabel').textContent=plateUnit;};
  $('#warmupForm').elements.unit.value=weightUnit();$('#plateForm').elements.set.value=isImperial()?'lb':'standard';$('#warmupForm').elements.unit.addEventListener('change',updateToolUnits);$('#plateForm').elements.set.addEventListener('change',updateToolUnits);updateToolUnits();
  $('#warmupForm').addEventListener('submit',event=>{event.preventDefault();try{const data=new FormData(event.currentTarget);const rows=calculateWarmup(data.get('weight'));$('#warmupOutput').innerHTML=rows.map(row=>`<div>${row.percent}% · <strong>${fmt(row.weight)} ${data.get('unit')}</strong> × ${row.reps} reps</div>`).join('')+'<small>Then move to your working sets after checking how the load feels.</small>';}catch(error){toast(error.message,true);}});
  $('#oneRmForm').addEventListener('submit',event=>{event.preventDefault();try{const data=new FormData(event.currentTarget);const value=estimateOneRm(data.get('weight'),data.get('reps'),data.get('formula'));$('#oneRmOutput').innerHTML=`Estimated 1RM: <strong>${fmt(value)} ${weightUnit()}</strong><br><small>Equation-based estimate, not a recommendation to test a maximal lift.</small>`;}catch(error){toast(error.message,true);}});
  $('#plateForm').addEventListener('submit',event=>{event.preventDefault();try{
    const data=new FormData(event.currentTarget);const unit=data.get('set')==='lb'?'lb':'kg';
    const presets={standard:[25,20,15,10,5,2.5,1.25],compact:[20,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]};
    const text=String(data.get('inventory')||'').trim();
    const owned=text&&text.split(',').map(part=>{const m=/^\s*(\d+(?:\.\d+)?)\s*(?:[x×]\s*(\d{1,2}))?\s*$/i.exec(part);if(!m)throw new Error('List plates like 20x2, 10x1, 2.5');return{plate:Number(m[1]),pairs:m[2]?Number(m[2]):1};});
    state.settings.plates={...state.settings.plates,[unit]:text};persist();
    const result=calculatePlates(Number(data.get('target')),Number(data.get('bar')),owned||presets[data.get('set')]);
    const perSide=result.result.map(item=>`${item.count} × ${item.plate}`).join(', ')||'No plates';
    $('#plateOutput').innerHTML=`Per side: <strong>${perSide} ${unit}</strong><br><small>${result.remaining>0.01?`Closest load without going over: ${result.remaining} ${unit} short per side.`:'Exact match.'}</small>`;
  }catch(error){toast(error.message,true);}});
  $('#plateForm').elements.set.addEventListener('change',hydratePlates);hydratePlates();
  for(const [id,key] of [['#proteinPerKg','proteinPerKg'],['#calorieAdjust','adjustment']])$(id).addEventListener('change',event=>{state.settings.energy={...state.settings.energy,[key]:event.target.value};persist();renderNutrition();});
  $('#workoutContent').addEventListener('keydown',event=>{if(event.key!=='Enter'||!event.target.matches('[data-field]'))return;event.preventDefault();const index=event.target.dataset.exercise;event.target.closest('.set-line')?.querySelector('[data-action="log-set"]')?.click();$(`[data-field="reps"][data-exercise="${index}"]`)?.focus();});
  $('#progressForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const row={date:new Date().toISOString(),weight:Number(data.get('weight'))?weightFromDisplay(data.get('weight')):null,waist:Number(data.get('waist'))?lengthFromDisplay(data.get('waist')):null,chest:Number(data.get('chest'))?lengthFromDisplay(data.get('chest')):null,arm:Number(data.get('arm'))?lengthFromDisplay(data.get('arm')):null,notes:String(data.get('notes')||'').trim()};if(!row.weight&&!row.waist&&!row.chest&&!row.arm&&!row.notes){toast('Add at least one measurement or note.',true);return;}const otherDay=item=>new Date(item.date).toDateString()!==new Date().toDateString();state.progress.weightLogs=state.progress.weightLogs.filter(otherDay);state.progress.measurements=state.progress.measurements.filter(otherDay);state.progress.weightLogs.push(row);state.progress.measurements.push({...row});if(row.weight)state.profile.weightKg=row.weight;persist();document.activeElement?.blur();event.target.reset();renderProgress();renderOverview();renderNutrition();hydrateProfileForm();$('#todayLog').open=false;toast('Measurements saved.');});
  $('#photoInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){toast('Choose an image file.',true);return;}if(file.size>20*1024*1024){toast('Choose an image smaller than 20 MB.',true);return;}try{const blob=await compressImage(file);await savePhoto({id:crypto.randomUUID(),createdAt:new Date().toISOString(),note:$('#photoNote').value.trim(),blob});$('#photoNote').value='';await renderPhotoGallery();toast('Compressed progress photo saved in this browser.');}catch(error){toast(error.message,true);}finally{event.target.value='';}});
  $('#exportBtn').addEventListener('click',()=>exportJson().then(()=>{state.settings.lastBackupAt=new Date().toISOString();persist();}).catch(error=>{$('#backupStatus').textContent=error.message;toast(error.message,true);}));
  $('#importInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{await importJson(file);}catch(error){toast(error.message||'Could not import this backup.',true);}finally{event.target.value='';}});
  for(const [id,build,name] of [['#csvSetsBtn',workoutCsv,'workouts'],['#csvBodyBtn',measurementCsv,'measurements']])$(id).addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([build(state)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=`fitness-${name}-${isoDay(new Date())}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);});
  document.addEventListener('click',event=>{const b=event.target.closest('[data-set-act]');if(b)changeSet(b);});
  $('#workoutHistory').addEventListener('toggle',event=>{if(event.target.open)openSession=event.target.dataset.id;},true);
  $('#workoutContent').addEventListener('change',event=>{const index=event.target.dataset.rest;const active=state.sessions.active;if(index===undefined||!active)return;const value=clampRest(event.target.value);event.target.value=value;const ex=active.exercises[index];ex.restSec=value;const planned=state.routines?.sessions?.[active.dayIndex]?.exercises.find(item=>item.id===ex.id);if(planned)planned.restSec=value;persist();});
  const restPick=$('#restDefault');const showRest=()=>{const value=clampRest(state.settings.restSeconds);restPick.value=value;$('#startRestBtn').textContent=`Start ${value}s`;};
  restPick.addEventListener('change',()=>{state.settings.restSeconds=clampRest(restPick.value);persist();showRest();});$('#workoutContent').addEventListener('focusin',showRest);$('#restDock').addEventListener('focusin',event=>{if(event.target!==restPick)showRest();});showRest();
  $('#restLess').addEventListener('click',()=>adjustRest(-15));$('#restMore').addEventListener('click',()=>adjustRest(15));
  $('#resetBtn').addEventListener('click',()=>resetAll().catch(error=>toast(error.message,true)));
  window.addEventListener('resize',()=>{if(currentView==='overview'||currentView==='progress')drawWeightChart();if(currentView==='progress')renderAnalytics();});
}

function initialize(){
  
  bindWarmupSetting({state:()=>state,save:persist});
  initBackupReminder({state:()=>state,save:persist});
  initReports({state:()=>state,save:persist,toast,library:()=>getExerciseLibrary({equipmentInventory:['barbell','dumbbells','machines','cables','bench','rack','bands','bodyweight']})});
  applyTheme(state.settings.colors);bindThemeControls(part=>{state.settings.colors={...state.settings.colors,...part};persist();});
  $('#currentDateLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
  hydrateProfileForm();updateSidebarProfile();refreshExercisePicker();renderDraftBuilder();hydrateReadinessForm();renderProgressionControls();renderOverview();renderPlan();renderNutrition();renderProgress();bindEvents();
  // Recovery after a refresh: an active workout remains available on this device.
  if(state.sessions.active)$('#activeWorkoutDot').hidden=false;
}
initialize();

function tone(name){return getComputedStyle(document.documentElement).getPropertyValue(name).trim();}
