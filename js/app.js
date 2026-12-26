import { APP_VERSION, DEFAULT_STATE, GOAL_LABELS, EQUIPMENT_LABELS, ISSUE_LABELS } from './constants.js';
import { loadState, saveState, clearState, getPhotos, savePhoto, deletePhoto, clearPhotos, compressImage, blobToDataUrl, dataUrlToBlob } from './storage.js';
import { generateRoutine, makeActiveWorkout, calculateEnergy, estimateWorkoutCalories, calculateWarmup, estimateOneRm, calculatePlates, getIssueWarning, profileSummary } from './engine.js';
import { kgToLb, lbToKg, cmToIn, inToCm, feetInchesToCm, cmToFeetInches } from './units.js';

let state = loadState();
let currentView = 'overview';
let restInterval = null;
let restSeconds = 0;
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

function persist() { try { saveState(state); } catch (error) { toast(`Could not save locally: ${error.message}`,true); } }
function toast(message,isError=false) {
  const node=document.createElement('div');node.className=`toast${isError?' error':''}`;node.textContent=message;$('#toastRegion').append(node);setTimeout(()=>node.remove(),3800);
}
function navigate(view) {
  const page=$(`[data-page="${view}"]`);if(!page)return;
  currentView=view;
  $$('.page-view').forEach(item=>item.classList.toggle('active',item===page));
  $$('.nav-item[data-view]').forEach(item=>item.classList.toggle('active',item.dataset.view===view));
  $('#viewTitle').textContent=({overview:'Overview',profile:'My profile',plan:'Training plan',workout:'Workout',nutrition:'Nutrition',tools:'Training tools',progress:'Progress',backup:'Data & backup'})[view]||'Overview';
  if(view==='overview')renderOverview();if(view==='plan')renderPlan();if(view==='workout')renderWorkout();if(view==='nutrition')renderNutrition();if(view==='progress')renderProgress();
  window.scrollTo({top:0,behavior:'smooth'});
}
function progressTask(label,task) {
  const panel=$('#globalProgress'),fill=$('#globalProgressFill'),text=$('#globalProgressText');panel.hidden=false;text.textContent=label;fill.style.width='8%';
  let value=8;const timer=setInterval(()=>{value=Math.min(91,value+Math.random()*13);fill.style.width=`${value}%`;},120);
  return Promise.resolve().then(task).then(result=>{clearInterval(timer);fill.style.width='100%';text.textContent='Done';return result;}).finally(()=>setTimeout(()=>{panel.hidden=true;fill.style.width='0%';},450));
}
function hydrateProfileForm() {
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
  state.profile.days=Math.max(2,Math.min(6,state.profile.days));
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
  renderOverview();renderProgress();renderNutrition();
  if(currentView==='workout')renderWorkout();
  toast(`Units changed to ${isImperial()?'pounds and feet / inches':'kilograms and centimeters'}.`);
}
function renderOverview() {
  const p=state.profile;$('#overviewCurrentWeight').textContent=p.weightKg?`${fmt(weightToDisplay(p.weightKg))} ${weightUnit()}`:'—';$('#overviewTargetWeight').textContent=p.targetWeightKg?`${fmt(weightToDisplay(p.targetWeightKg))} ${weightUnit()}`:'—';
  const since=Date.now()-7*86400000;const recent=state.sessions.history.filter(session=>new Date(session.finishedAt||session.startedAt).getTime()>=since);
  const volume=recent.reduce((sum,session)=>sum+session.exercises.reduce((inner,ex)=>inner+ex.logs.length,0),0);$('#overviewVolume').innerHTML=`${volume} <small>sets</small>`;
  $('#overviewStreak').innerHTML=`${calculateStreak()} <small>days</small>`;
  const next=state.routines?.sessions?.[0];$('#nextWorkoutName').textContent=state.sessions.active?`${state.sessions.active.routineName} in progress`:next?.name||'Build your first plan';$('#nextWorkoutMeta').textContent=state.sessions.active?'Your active session is saved on this device.':next?`${next.exercises.length} exercises · ${profileSummary(p)}`:'Set your goal and equipment to create a tailored routine.';
  $('#startWorkoutBtn').textContent=state.sessions.active?'Resume workout ↗':'Start workout ↗';$('#activeWorkoutDot').hidden=!state.sessions.active;
  renderWeekly();drawWeightChart();
}
function calculateStreak() {
  const dates=new Set(state.sessions.history.map(session=>isoDay(session.finishedAt||session.startedAt)));let count=0;const cursor=new Date();
  if(!dates.has(isoDay(cursor)))cursor.setDate(cursor.getDate()-1);
  while(dates.has(isoDay(cursor))&&count<365){count++;cursor.setDate(cursor.getDate()-1);}return count;
}
function renderWeekly() {
  const container=$('#weekDays');container.innerHTML='';const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];const now=new Date();const mondayOffset=(now.getDay()+6)%7;const monday=new Date(now);monday.setDate(now.getDate()-mondayOffset);let count=0;
  for(let i=0;i<7;i++){const date=new Date(monday);date.setDate(monday.getDate()+i);const done=state.sessions.history.some(session=>isoDay(session.finishedAt||session.startedAt)===isoDay(date));if(done)count++;const div=document.createElement('div');div.className=`day-chip${done?' done':''}`;div.innerHTML=`<span>${days[date.getDay()]}</span><div class="day-dot">${done?'✓':date.getDate()}</div>`;container.append(div);}
  $('#weeklyActivity').textContent=`${count} session${count===1?'':'s'} logged`;
}
function drawWeightChart() {
  const canvas=$('#weightChart');if(!canvas)return;const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(145*dpr));const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=rect.width,h=145;ctx.clearRect(0,0,w,h);
  const logs=[...state.progress.weightLogs].filter(row=>Number.isFinite(Number(row.weight))).sort((a,b)=>a.date.localeCompare(b.date)).slice(-30);ctx.strokeStyle='#2b352c';ctx.lineWidth=1;
  for(let i=0;i<4;i++){const y=15+i*(h-33)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  if(!logs.length){ctx.fillStyle='#748071';ctx.font='11px system-ui';ctx.fillText('Your weigh-ins will build this chart.',12,70);$('#weightChartSummary').textContent='Log a weigh-in to see your trend';return;}
  const values=logs.map(row=>weightToDisplay(Number(row.weight)));let min=Math.min(...values),max=Math.max(...values);if(max-min<1){min-=.5;max+=.5;}const points=values.map((value,index)=>({x:logs.length===1?w/2:12+index*(w-24)/(logs.length-1),y:12+(max-value)/(max-min)*(h-35)}));
  const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'rgba(182,243,107,.22)');gradient.addColorStop(1,'rgba(182,243,107,0)');ctx.beginPath();points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.lineTo(points.at(-1).x,h-15);ctx.lineTo(points[0].x,h-15);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  ctx.beginPath();points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.strokeStyle='#b6f36b';ctx.lineWidth=2;ctx.stroke();points.forEach(point=>{ctx.beginPath();ctx.arc(point.x,point.y,3,0,Math.PI*2);ctx.fillStyle='#b6f36b';ctx.fill();});
  $('#weightChartSummary').textContent=`${fmt(values[0])} → ${fmt(values.at(-1))} ${weightUnit()}`;
}
function renderPlan() {
  const plan=state.routines;const summary=$('#planSummary'),days=$('#routineDays');
  if(!plan){summary.innerHTML='<div class="empty-state"><span>▦</span><h2>Your plan starts here.</h2><p>Complete your profile, then generate a structured routine matched to your equipment and screening flags.</p></div>';days.innerHTML='<div class="empty-placeholder">No routine generated yet.</div>';return;}
  const exerciseCount=plan.sessions.reduce((sum,day)=>sum+day.exercises.length,0);summary.innerHTML=`<div class="plan-overview"><div><div class="panel-kicker">GENERATED ${dateLabel(plan.generatedAt).toUpperCase()}</div><h2>${GOAL_LABELS[plan.goal]||'Training'} split</h2><p>${profileSummary(state.profile)} · ${plan.issues.length?`${plan.issues.length} screening flag(s) applied`:'No issue flags selected'}</p></div><div class="plan-stat"><strong>${plan.days}</strong><small>DAYS / WEEK</small></div><div class="plan-stat"><strong>${exerciseCount}</strong><small>EXERCISES</small></div><div class="plan-stat"><strong>${plan.sessions.length}</strong><small>SESSIONS</small></div></div>`;
  $('#equipmentHint').textContent=EQUIPMENT_LABELS[plan.equipment]||'Equipment';days.innerHTML=plan.sessions.map((day,index)=>`<article class="panel routine-card"><div class="routine-card-top"><div><h3>${escapeHtml(day.name)}</h3><small>${escapeHtml(day.focus)} · ${day.exercises.length} movements</small></div><span class="day-tag">DAY ${index+1}</span></div>${day.exercises.map(ex=>`<div class="exercise-row"><div><strong>${escapeHtml(ex.name)}</strong><small>${escapeHtml(ex.muscle)}</small></div><div class="exercise-meta">${ex.sets} × ${ex.repsMin}–${ex.repsMax}</div></div>`).join('')}<button class="button button-secondary start-day" data-day-index="${index}">Start this session ↗</button></article>`).join('');
}
function renderWorkout() {
  const container=$('#workoutContent');const active=state.sessions.active;const unit=weightUnit();
  if(!active){container.innerHTML='<div class="panel empty-state"><span>↗</span><h2>No active session.</h2><p>Start a session from your training plan or overview when you are ready.</p><button class="button button-primary" data-view="plan">View training plan</button></div>';$('#restDock').style.display='none';return;}
  $('#restDock').style.display='flex';const completed=active.exercises.reduce((sum,ex)=>sum+ex.logs.length,0);const expected=active.exercises.reduce((sum,ex)=>sum+ex.sets,0);const percent=expected?Math.min(100,completed/expected*100):0;
  container.innerHTML=`<div class="workout-session-head"><div><div class="panel-kicker">${dateLabel(active.startedAt).toUpperCase()} · ${escapeHtml(String(active.focus||'').toUpperCase())}</div><h2>${escapeHtml(active.routineName)}</h2><span class="subtle-label">${completed} / ${expected} SETS LOGGED</span></div><span class="day-tag">IN PROGRESS</span></div><div class="workout-progress"><span style="width:${percent}%"></span></div>${active.exercises.map((ex,index)=>`<article class="panel workout-exercise"><div class="workout-exercise-head"><div><h3>${index+1}. ${escapeHtml(ex.name)}</h3><p>${escapeHtml(ex.muscle)} · target ${ex.sets} sets × ${ex.repsMin}–${ex.repsMax} reps · ${ex.restSec}s rest</p></div><span class="exercise-badge">${ex.logs.length}/${ex.sets} SETS</span></div><div class="set-list">${Array.from({length:Math.max(ex.sets,ex.logs.length+1)},(_,setIndex)=>{const log=ex.logs[setIndex];return log?`<div class="set-line"><span class="set-number">${setIndex+1}</span><span class="set-done">✓ ${fmt(weightToDisplay(log.weight))} ${unit} × ${log.reps} · RPE ${log.rpe}${log.pain?' · pain flagged':''}</span></div>`:`<div class="set-line"><span class="set-number">${setIndex+1}</span><label>Weight (${unit})<input type="number" min="0" step="0.1" data-field="weight" data-exercise="${index}" value="${ex.targetWeightKg?fmt(weightToDisplay(ex.targetWeightKg)): ''}" placeholder="0"></label><label>Reps<input type="number" min="1" max="100" step="1" data-field="reps" data-exercise="${index}" value="${ex.repsMax}"></label><label>RPE<select data-field="rpe" data-exercise="${index}">${[6,7,8,9,10].map(value=>`<option value="${value}" ${value===8?'selected':''}>${value}</option>`).join('')}</select></label><label>Pain?<select data-field="pain" data-exercise="${index}"><option value="no">No</option><option value="yes">Yes</option></select></label><button class="button button-quiet" data-action="log-set" data-exercise="${index}">Log set</button></div>`;}).join('')}</div>${ex.logs.some(log=>log.pain)?'<div class="pain-inline">Pain was reported for this movement. Stop rather than pushing through pain and reassess with qualified guidance.</div>':''}<div class="muted" style="font-size:8px;margin-top:9px">${escapeHtml(ex.progressionNote||'Use controlled technique and leave reps in reserve.')}</div></article>`).join('')}<div class="workout-actions"><button class="button button-secondary" id="cancelWorkoutBtn">End without saving session</button><button class="button button-primary" id="finishWorkoutBtn">Finish session ✓</button></div>`;
}
function renderNutrition() {
  const values=calculateEnergy(state.profile);if(!values){['bmrValue','tdeeValue','calorieTargetValue','proteinTargetValue','proteinRange'].forEach(id=>$('#'+id).textContent='—');return;}
  $('#bmrValue').textContent=fmt(values.bmr);$('#tdeeValue').textContent=fmt(values.tdee);$('#calorieTargetValue').textContent=fmt(values.calories);$('#proteinTargetValue').textContent=fmt(values.protein);$('#proteinRange').textContent=`${values.proteinLow}–${values.proteinHigh} g`;
  const direction=values.adjustment<0?'a modest deficit':values.adjustment>0?'a modest surplus':'near estimated maintenance';$('#nutritionGuidance').textContent=`Your ${GOAL_LABELS[state.profile.goal]?.toLowerCase()||'fitness'} target is estimated at ${fmt(values.calories)} kcal/day (${direction}). These calculations are estimates, not a prescription; adjust using trends, recovery and professional guidance where appropriate.`;
}
function renderProgress() {
  const logs=[...state.progress.weightLogs].sort((a,b)=>b.date.localeCompare(a.date));$('#weightLogList').innerHTML=logs.length?logs.slice(0,12).map(row=>{const measures=[['Waist',row.waist],['Chest',row.chest],['Arm',row.arm]].filter(([,value])=>Number(value)>0).map(([label,value])=>`${label} ${fmt(lengthToDisplay(value))} ${lengthUnit()}`).join(' · ');return `<div class="weight-log-item"><div><strong>${row.weight?`${fmt(weightToDisplay(row.weight))} ${weightUnit()}`:'Check-in'}</strong><small>${dateLabel(row.date)}${row.notes?` · ${escapeHtml(row.notes)}`:''}</small></div><span>${measures}</span></div>`;}).join(''):'<div class="empty-placeholder">No check-ins recorded yet.</div>';
  renderPhotoGallery();drawWeightChart();
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
async function renderPhotoGallery() {
  const gallery=$('#photoGallery');try{const photos=await getPhotos();gallery.innerHTML='';if(!photos.length){gallery.innerHTML='<div class="empty-placeholder">No photos saved yet.</div>';return;}photos.forEach(photo=>{const tile=document.createElement('article');tile.className='photo-tile';const img=document.createElement('img');const url=URL.createObjectURL(photo.blob);img.src=url;img.alt=photo.note||'Private progress photo';img.onload=()=>URL.revokeObjectURL(url);const meta=document.createElement('div');const title=document.createElement('strong');title.textContent=photo.note||'Progress photo';const date=document.createElement('small');date.textContent=dateLabel(photo.createdAt);const remove=document.createElement('button');remove.textContent='Remove photo';remove.addEventListener('click',async()=>{if(confirm('Delete this photo from this browser?')){await deletePhoto(photo.id);renderPhotoGallery();}});meta.append(title,date,remove);tile.append(img,meta);gallery.append(tile);});}catch(error){gallery.textContent=error.message;}}
function updateSidebarProfile(){const label=(state.profile.name||'Your profile').trim();$('#sidebarUserName').textContent=label;$('#profileBadge').textContent=label==='Your profile'?'U':label.slice(0,1).toUpperCase();}
function startWorkout(day) {if(state.sessions.active){navigate('workout');return;}if(!day){toast('Generate a training plan first.',true);navigate('plan');return;}state.sessions.active=makeActiveWorkout(day);persist();navigate('workout');toast(`${day.name} started. Your session is saved locally.`);renderOverview();}
function logSet(index,button) {
  const ex=state.sessions.active?.exercises[index];if(!ex)return;const card=button.closest('.workout-exercise');const enteredWeight=Number($(`[data-field="weight"][data-exercise="${index}"]`,card)?.value||0);const weight=weightFromDisplay(enteredWeight);const reps=Number($(`[data-field="reps"][data-exercise="${index}"]`,card)?.value||0);const rpe=Number($(`[data-field="rpe"][data-exercise="${index}"]`,card)?.value||8);
  if(!Number.isFinite(weight)||weight<0||!Number.isInteger(reps)||reps<1){toast('Enter a valid weight and rep count.',true);return;}
  const pain=$(`[data-field="pain"][data-exercise="${index}"]`,card)?.value==='yes';
  ex.logs.push({weight,reps,rpe,pain,loggedAt:new Date().toISOString()});persist();renderWorkout();renderOverview();startRest(ex.restSec||90);
  if(pain)toast('Pain flagged. Stop or modify the movement; do not push through pain.',true);else toast('Set logged. Rest timer started.');
}
function finishWorkout(){const active=state.sessions.active;if(!active)return;if(!active.exercises.some(ex=>ex.logs.length)){toast('Log at least one working set before finishing.',true);return;}active.finishedAt=new Date().toISOString();state.sessions.history.push(active);state.sessions.history=state.sessions.history.slice(-250);state.sessions.active=null;persist();stopRest();navigate('overview');toast('Session saved. Your next targets will reflect this training history.');}
function cancelWorkout(){if(!confirm('End this active session without adding it to workout history? Logged sets in this active session will be discarded.'))return;state.sessions.active=null;persist();stopRest();navigate('overview');}
function startRest(seconds=90){stopRest();restSeconds=Math.max(0,Number(seconds)||90);updateRestLabel();restInterval=setInterval(()=>{restSeconds=Math.max(0,restSeconds-1);updateRestLabel();if(restSeconds===0){stopRest();notifyRestComplete();}},1000);}
function updateRestLabel(){const minutes=String(Math.floor(restSeconds/60)).padStart(2,'0');const seconds=String(restSeconds%60).padStart(2,'0');$('#restTimerLabel').textContent=`${minutes}:${seconds}`;}
function stopRest(){if(restInterval)clearInterval(restInterval);restInterval=null;}
function notifyRestComplete(){$('#restTimerLabel').textContent='READY';try{if('vibrate'in navigator)navigator.vibrate([150,80,150]);const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx){const audio=new AudioCtx();const oscillator=audio.createOscillator();const gain=audio.createGain();oscillator.connect(gain);gain.connect(audio.destination);oscillator.frequency.value=660;gain.gain.value=.035;oscillator.start();oscillator.stop(audio.currentTime+.18);}}catch{}toast('Rest complete. Next set when ready.');}
function exportJson(){return getPhotos().then(async photos=>{const photoData=await Promise.all(photos.map(async photo=>({id:photo.id,createdAt:photo.createdAt,note:photo.note,dataUrl:await blobToDataUrl(photo.blob)})));const backup={app:'Fitness',version:APP_VERSION,exportedAt:new Date().toISOString(),state,photos:photoData};const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`fitness-backup-${isoDay(new Date())}.json`;a.click();URL.revokeObjectURL(url);$('#backupStatus').textContent='Backup downloaded. Keep the JSON file somewhere private.';});}
async function importJson(file){const data=JSON.parse(await file.text());if(data.app!=='Fitness'||!data.state?.profile||!data.state?.sessions)throw new Error('This file is not a valid Fitness backup.');if(!confirm('Import this backup and replace the current data on this device?'))return;const incoming=data.state;state={profile:{...structuredClone(DEFAULT_STATE.profile),...incoming.profile,issues:Array.isArray(incoming.profile.issues)?incoming.profile.issues:[]},routines:incoming.routines??null,sessions:{...structuredClone(DEFAULT_STATE.sessions),...incoming.sessions,history:Array.isArray(incoming.sessions.history)?incoming.sessions.history:[]},progress:{...structuredClone(DEFAULT_STATE.progress),...incoming.progress,weightLogs:Array.isArray(incoming.progress?.weightLogs)?incoming.progress.weightLogs:[],measurements:Array.isArray(incoming.progress?.measurements)?incoming.progress.measurements:[]},settings:{...structuredClone(DEFAULT_STATE.settings),...incoming.settings,unit:incoming.settings?.unit==='lb'?'lb':'kg'}};persist();await clearPhotos();for(const photo of (Array.isArray(data.photos)?data.photos:[])){if(photo.dataUrl)await savePhoto({id:photo.id||crypto.randomUUID(),createdAt:photo.createdAt||new Date().toISOString(),note:String(photo.note||''),blob:dataUrlToBlob(photo.dataUrl)});}hydrateProfileForm();updateSidebarProfile();renderOverview();renderNutrition();renderPlan();renderProgress();navigate('overview');$('#backupStatus').textContent='Backup restored successfully.';toast('Backup restored on this device.');}
async function resetAll(){if(!confirm('Permanently delete this app\'s saved data and progress photos from this browser? Export a backup first if needed.'))return;clearState();await clearPhotos();state=structuredClone(DEFAULT_STATE);persist();hydrateProfileForm();updateSidebarProfile();renderOverview();renderPlan();renderNutrition();renderProgress();navigate('overview');$('#backupStatus').textContent='Local data reset completed.';toast('Local workspace reset.');}

function bindEvents(){
  $('#navList').addEventListener('click',event=>{const button=event.target.closest('[data-view]');if(button)navigate(button.dataset.view);});
  document.addEventListener('click',event=>{const nav=event.target.closest('[data-view]');if(nav&&!nav.closest('#navList'))navigate(nav.dataset.view);const start=event.target.closest('.start-day');if(start){const day=state.routines?.sessions?.[Number(start.dataset.dayIndex)];if(day)startWorkout(day);}const log=event.target.closest('[data-action="log-set"]');if(log)logSet(Number(log.dataset.exercise),log);});
  $('#profileForm').addEventListener('change',event=>{if(event.target.id==='unitSystemSelect'){changeUnitSystem(event.target.value);return;}readProfileForm();});$('#profileForm').addEventListener('input',event=>{if(event.target.matches('input[type="number"]'))readProfileForm();});
  const generate=async()=>{if(state.profile.issues.includes('cardio'))toast('Cardiovascular restriction is flagged. Follow clinician guidance before selecting training intensity.',true);const plan=await progressTask('Adapting exercise selection and progression…',()=>generateRoutine(state.profile,state.sessions));state.routines=plan;persist();renderPlan();renderOverview();toast('Training plan recalculated from your profile and recent logs.');navigate('plan');};
  $('#generatePlanBtn').addEventListener('click',generate);$('#generateRoutineBtn').addEventListener('click',generate);$('#startWorkoutBtn').addEventListener('click',()=>state.sessions.active?navigate('workout'):startWorkout(state.routines?.sessions?.[0]));
  $('#finishWorkoutBtn')?.addEventListener('click',finishWorkout);$('#cancelWorkoutBtn')?.addEventListener('click',cancelWorkout);
  $('#workoutContent').addEventListener('click',event=>{if(event.target.id==='finishWorkoutBtn')finishWorkout();if(event.target.id==='cancelWorkoutBtn')cancelWorkout();});
  $('#startRestBtn').addEventListener('click',()=>startRest(90));$('#skipRestBtn').addEventListener('click',()=>{stopRest();restSeconds=0;updateRestLabel();});
  $('#energyForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const result=estimateWorkoutCalories(state.profile.weightKg,data.get('met'),data.get('duration'),data.get('intensity'));$('#sessionCalories').textContent=result?fmt(result):'—';});
  const updateToolUnits=()=>{const warmupUnit=$('#warmupForm').elements.unit.value;$('#warmupUnitLabel').textContent=warmupUnit;const plateUnit=$('#plateForm').elements.set.value==='lb'?'lb':'kg';$('#plateTargetUnitLabel').textContent=plateUnit;$('#plateBarUnitLabel').textContent=plateUnit;};
  $('#warmupForm').elements.unit.value=weightUnit();$('#plateForm').elements.set.value=isImperial()?'lb':'standard';$('#warmupForm').elements.unit.addEventListener('change',updateToolUnits);$('#plateForm').elements.set.addEventListener('change',updateToolUnits);updateToolUnits();
  $('#warmupForm').addEventListener('submit',event=>{event.preventDefault();try{const data=new FormData(event.currentTarget);const rows=calculateWarmup(data.get('weight'));$('#warmupOutput').innerHTML=rows.map(row=>`<div>${row.percent}% · <strong>${fmt(row.weight)} ${data.get('unit')}</strong> × ${row.reps} reps</div>`).join('')+'<small>Then move to your working sets after checking how the load feels.</small>';}catch(error){toast(error.message,true);}});
  $('#oneRmForm').addEventListener('submit',event=>{event.preventDefault();try{const data=new FormData(event.currentTarget);const value=estimateOneRm(data.get('weight'),data.get('reps'),data.get('formula'));$('#oneRmOutput').innerHTML=`Estimated 1RM: <strong>${fmt(value)} ${weightUnit()}</strong><br><small>Equation-based estimate, not a recommendation to test a maximal lift.</small>`;}catch(error){toast(error.message,true);}});
  $('#plateForm').addEventListener('submit',event=>{event.preventDefault();try{const data=new FormData(event.currentTarget);const sets={standard:[25,20,15,10,5,2.5,1.25],compact:[20,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]};const target=data.get('set')==='lb'?lbToKg(data.get('target')):Number(data.get('target'));const bar=data.get('set')==='lb'?lbToKg(data.get('bar')):Number(data.get('bar'));const plates=data.get('set')==='lb'?sets.lb.map(lbToKg):sets[data.get('set')];const result=calculatePlates(target,bar,plates);const unit=data.get('set')==='lb'?'lb':'kg';const perSide=result.result.map(item=>`${item.count} × ${(unit==='lb'?kgToLb(item.plate):item.plate).toFixed(2).replace(/\.00$/,'')}`).join(', ')||'No plates';$('#plateOutput').innerHTML=`Per side: <strong>${perSide} ${unit}</strong><br><small>${result.remaining>0.01?'Not an exact match with selected plates.':'Balanced loading for each side.'}</small>`;}catch(error){toast(error.message,true);}});
  $('#progressForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const row={date:new Date().toISOString(),weight:Number(data.get('weight'))?weightFromDisplay(data.get('weight')):null,waist:Number(data.get('waist'))?lengthFromDisplay(data.get('waist')):null,chest:Number(data.get('chest'))?lengthFromDisplay(data.get('chest')):null,arm:Number(data.get('arm'))?lengthFromDisplay(data.get('arm')):null,notes:String(data.get('notes')||'').trim()};if(!row.weight&&!row.waist&&!row.chest&&!row.arm&&!row.notes){toast('Add at least one measurement or note.',true);return;}state.progress.weightLogs.push(row);state.progress.weightLogs=state.progress.weightLogs.slice(-300);state.progress.measurements.push({...row});if(row.weight)state.profile.weightKg=row.weight;persist();event.currentTarget.reset();renderProgress();renderOverview();renderNutrition();hydrateProfileForm();toast('Check-in saved locally.');});
  $('#photoInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){toast('Choose an image file.',true);return;}if(file.size>20*1024*1024){toast('Choose an image smaller than 20 MB.',true);return;}try{const blob=await compressImage(file);await savePhoto({id:crypto.randomUUID(),createdAt:new Date().toISOString(),note:$('#photoNote').value.trim(),blob});$('#photoNote').value='';await renderPhotoGallery();toast('Compressed progress photo saved in this browser.');}catch(error){toast(error.message,true);}finally{event.target.value='';}});
  $('#exportBtn').addEventListener('click',()=>exportJson().catch(error=>{$('#backupStatus').textContent=error.message;toast(error.message,true);}));
  $('#importInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{await importJson(file);}catch(error){toast(error.message||'Could not import this backup.',true);}finally{event.target.value='';}});
  $('#resetBtn').addEventListener('click',()=>resetAll().catch(error=>toast(error.message,true)));
  window.addEventListener('resize',()=>{if(currentView==='overview'||currentView==='progress')drawWeightChart();});
}

function initialize(){
  $('#currentDateLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
  hydrateProfileForm();updateSidebarProfile();renderOverview();renderPlan();renderNutrition();renderProgress();bindEvents();
  // Recovery after a refresh: an active workout remains available on this device.
  if(state.sessions.active)$('#activeWorkoutDot').hidden=false;
}
initialize();
