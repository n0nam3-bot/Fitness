import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW_BASE = 'https://raw.githubusercontent.com/n0nam3-bot/Fitness/main/';
const REQUIRED_IDS = [
  'appShell','navList','currentDateLabel','viewTitle','profileBadge','pageOverview','pageProfile','pagePlan','pageWorkout','pageNutrition','pageTools','pageProgress','pageBackup','toastRegion','globalProgress','globalProgressFill','globalProgressText','overviewCurrentWeight','overviewTargetWeight','overviewVolume','overviewStreak','nextWorkoutName','nextWorkoutMeta','startWorkoutBtn','generatePlanBtn','weightChart','weeklyActivity','profileForm','planSummary','routineDays','generateRoutineBtn','equipmentHint','issueGrid','issueNotice','workoutContent','restTimerLabel','startRestBtn','skipRestBtn','bmrValue','tdeeValue','calorieTargetValue','proteinTargetValue','energyForm','sessionCalories','warmupForm','warmupOutput','oneRmForm','oneRmOutput','plateForm','plateOutput','progressForm','weightLogList','photoInput','photoNote','photoGallery','exportBtn','importInput','resetBtn','backupStatus'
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

if(errors.length){console.error(`FITNESS AUDIT FAILED (${errors.length})`);errors.forEach((error,index)=>console.error(`${index+1}. ${error}`));process.exit(1);}
console.log(`FITNESS AUDIT PASSED — ${files.length} repository files checked; ${REQUIRED_IDS.length} required DOM IDs; ${REQUIRED_STORAGE.length} storage keys; JavaScript and CSS syntax checks passed.`);
