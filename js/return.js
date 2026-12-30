// Return-to-training plan and pain scores. A simple personal rule, stored in settings.returnPlan.
const STAGES = [[2, 0.5], [2, 0.7], [3, 0.85]];
const score = v => Number.isInteger(v) ? v : '–';

export function applyReturn(session, plan, history) {
  if (!plan) return session;
  const [sets, load] = STAGES[plan.stage];
  session.returnStage = plan.stage + 1;
  for (const ex of session.exercises) {
    const last = [...history].reverse().filter(s => !s.returnStage).flatMap(s => s.exercises).find(e => e.id === ex.id && e.logs?.some(l => l.kind !== 'warmup'));
    const usual = last ? Math.max(...last.logs.filter(l => l.kind !== 'warmup').map(l => l.weight)) : ex.targetWeightKg || 0;
    ex.sets = Math.min(ex.sets, sets);
    ex.targetWeightKg = Math.round(usual * load * 2) / 2;
    ex.progressionNote = `Return stage ${plan.stage + 1}: ${usual ? `about ${load * 100}% of your usual weight` : 'start very light'}. Leave 3 reps in reserve.`;
  }
  return session;
}

export function canMoveUp(plan, history) {
  const two = history.filter(s => s.returnStage === plan.stage + 1 && s.startedAt >= plan.stageAt).slice(-2);
  return two.length === 2 && two.every(s => [s.painBefore, s.painAfter].every(v => Number.isInteger(v) && v <= 3));
}

export function stepBack(plan, session) {
  if (!plan || Math.max(session.painBefore ?? 0, session.painAfter ?? 0) < 7) return plan;
  return { ...plan, stage: Math.max(0, plan.stage - 1), stageAt: new Date().toISOString() };
}

export function painRow(session, key, label) {
  const options = Array.from({ length: 11 }, (_, n) => `<option ${session[key] === n ? 'selected' : ''}>${n}</option>`).join('');
  return `<div class="panel"><label class="field"><span>${label} (0 none, 10 worst)</span><select data-pain-key="${key}"><option value="">Not scored</option>${options}</select></label></div>`;
}

export function returnPanel(plan, history, issues = []) {
  // Offered only when it is likely to help: an injury filter, recent pain or a two-week break.
  const latest = history.at(-1);
  const relevant = plan || issues.length || (latest && (Date.now() - Date.parse(latest.startedAt) > 14 * 864e5 || latest.painBefore > 3 || latest.painAfter > 3));
  if (!relevant) return '';
  const good = plan ? history.filter(s => s.returnStage === plan.stage + 1 && s.startedAt >= plan.stageAt).slice(-2).filter(s => [s.painBefore, s.painAfter].every(v => Number.isInteger(v) && v <= 3)).length : 0;
  const scores = history.filter(s => Number.isInteger(s.painBefore) || Number.isInteger(s.painAfter)).slice(-3)
    .map(s => `${new Date(s.startedAt).toLocaleDateString()}: ${score(s.painBefore)} before, ${score(s.painAfter)} after`).join('<br>');
  const body = plan
    ? `<p>Stage ${plan.stage + 1} of 3: up to ${STAGES[plan.stage][0]} sets at ${STAGES[plan.stage][1] * 100}% of your usual weight.</p><p class="muted">Move up after two workouts scored 3 or lower. A 7 or higher steps you back. Done: ${good} of 2.</p>
       <button type="button" class="button button-primary" data-return="up" ${canMoveUp(plan, history) ? '' : 'disabled'}>${plan.stage === 2 ? 'Finish return plan' : 'Move up a stage'}</button>
       <button type="button" class="button button-secondary" data-return="end">End plan</button>`
    : `<p class="muted">Coming back from a break or a sore spot? Start light and build up in three stages.</p><button type="button" class="button button-secondary" data-return="start">Start return plan</button>`;
  return `<h2>Return to training</h2>${body}${scores ? `<p class="muted">${scores}</p>` : ''}`;
}
