import MOVEMENTS from './guides/index.js';
import BUILT_IN from './exercises/index.js';
// Offline form guides and stick-figure diagrams. No network, no dependencies.
// Pose: head, shoulder, elbow, hand, hip, knee, foot as x,y pairs. hot: t torso, u upper arm, f forearm, q thigh, c shin.
export const GUIDES = Object.fromEntries(BUILT_IN.map(e => [e.id, [e.demo.movement, e.demo.setup]]));
// Plain cue while moving start to finish, then while moving back.
export const PATTERNS = MOVEMENTS;
export const CUES = Object.fromEntries(Object.entries(MOVEMENTS).map(([k, m]) => [k, m.cues]));
export function patternFor(ex, pattern) {
  const n = ex.name;
  if (/incline push/i.test(n)) return 'inclinepush';
  if (/knee push/i.test(n)) return 'kneepush';
  if (/preacher|concentration|incline dumbbell curl/i.test(n)) return 'seatedcurl';
  if (/floor press/i.test(n)) return 'floorpress';
  if (/sumo squat|^dumbbell squat$/i.test(n)) return 'hangsquat';
  if (/pull.?through/i.test(n)) return 'pullthrough';
  if (/good morning/i.test(n) && !ex.gear.includes('barbell')) return 'chestgm';
  if (/kneeling pulldown/i.test(n)) return 'kneelpull';
  return pattern;
}
const make = (name, start, finish, go, back, avoid, second, hot, joint) => { PATTERNS[name] = { hot, joint, start, finish, steps: [go, back], avoid, second }; CUES[name] = [go, back]; };
make('skull', '14,64 26,68 26,52 26,36 58,68 72,66 76,90', '14,64 26,68 24,52 11,57 58,68 72,66 76,90', 'Bend your elbows toward your forehead. Breathe in.', 'Straighten your arms. Breathe out.', ['Moving your upper arms', 'Flaring your elbows'], 'Forearms', 'u', 'elbow');
make('dip', '50,24 50,36 52,50 52,64 50,62 54,76 44,86', '52,40 48,50 36,56 52,64 48,76 52,89 42,95', 'Lower until your elbows are near 90 degrees. Breathe in.', 'Press up. Breathe out.', ['Dropping too deep', 'Shrugging'], 'Chest', 'tu', 'elbow');
make('straightarm', '52,16 50,28 64,24 76,18 46,54 49,73 48,92', '52,16 50,28 52,43 54,57 46,54 49,73 48,92', 'Sweep the bar to your thighs. Breathe out.', 'Let it rise slowly. Breathe in.', ['Bending your elbows', 'Swinging your torso'], 'Triceps', 'tu', 'shoulder');
make('legraise', '50,28 50,40 50,24 50,8 50,64 50,78 50,92', '50,28 50,40 50,24 50,8 50,64 68,60 68,76', 'Raise your knees. Breathe out.', 'Lower slowly. Breathe in.', ['Swinging', 'Arching your lower back'], 'Grip', 't', 'hip');
make('crunch', '50,30 50,42 56,36 52,30 46,66 56,90 34,91', '66,56 58,62 66,66 70,56 46,68 56,90 34,91', 'Curl your ribs toward your hips. Breathe out.', 'Uncurl slowly. Breathe in.', ['Pulling with your arms', 'Sitting back onto your heels'], 'Hip flexors', 't', 'hip');
make('nordic', '50,22 50,34 56,46 58,36 50,62 50,88 30,90', '84,66 74,72 78,86 86,90 62,80 50,88 30,90', 'Lower forward slowly. Breathe in.', 'Push off lightly and pull back up. Breathe out.', ['Bending at the hips', 'Dropping without control'], 'Glutes', 'q', 'knee');
make('birddog', '24,58 34,62 34,76 34,90 62,64 62,88 78,90', '22,56 34,62 20,58 6,56 62,64 78,62 93,60', 'Reach one arm and the opposite leg out. Breathe out.', 'Bring them back. Breathe in.', ['Twisting your hips', 'Sagging your lower back'], 'Glutes', 't', 'hip');
make('pecdeck', '50,22 50,34 52,38 58,38 50,68 68,68 68,92', '50,22 50,34 62,38 76,38 50,68 68,68 68,92', 'Bring your arms together. Breathe out.', 'Open slowly. Breathe in.', ['Opening past a comfortable stretch', 'Shrugging'], 'Front shoulders', 'tu', 'shoulder');
make('revdeck', '50,22 50,34 62,38 76,38 50,68 68,68 68,92', '50,22 50,34 50,38 54,38 50,68 68,68 68,92', 'Sweep your arms out and back. Breathe out.', 'Return slowly. Breathe in.', ['Using momentum', 'Shrugging'], 'Upper back', 'tu', 'shoulder');
make('crossover', '50,16 50,28 52,30 56,26 50,54 56,73 60,92', '52,17 52,29 62,40 72,50 50,54 56,73 60,92', 'Bring your hands down and together. Breathe out.', 'Open slowly. Breathe in.', ['Bending and pressing your elbows', 'Leaning on the weight'], 'Front shoulders', 'tu', 'shoulder');
make('abduct', '48,22 48,34 52,48 56,62 48,68 66,68 66,92', '48,22 48,34 52,48 56,62 48,68 66,68 66,92', 'Press your knees apart. Breathe out.', 'Return slowly. Breathe in.', ['Rocking your body', 'Letting the weights slam'], 'Hips', 'q', 'knee');
make('adduct', '48,22 48,34 52,48 56,62 48,68 66,68 66,92', '48,22 48,34 52,48 56,62 48,68 66,68 66,92', 'Squeeze your knees together. Breathe out.', 'Open slowly. Breathe in.', ['Forcing the stretch', 'Jerking the weight'], 'Hips', 'q', 'knee');
make('landmine', '50,16 50,28 52,42 60,32 50,54 50,73 50,92', '52,17 52,29 64,22 76,14 50,54 50,73 50,92', 'Press up and forward. Breathe out.', 'Lower to your shoulder. Breathe in.', ['Arching your lower back', 'Flaring your elbow'], 'Triceps', 'u', 'elbow');
make('carry', '50,15 50,27 50,41 50,55 50,54 60,72 66,92', '50,15 50,27 50,41 50,55 50,54 52,73 50,92', 'Take a short, steady step.', 'Keep breathing and stay tall.', ['Leaning to one side', 'Shrugging'], 'Grip, traps', 't', 'knee');
make('lyingcurl', '14,62 26,66 24,78 30,86 56,68 72,68 88,68', '14,62 26,66 24,78 30,86 56,68 72,68 72,52', 'Pull your heels toward your hips. Breathe out.', 'Lower slowly. Breathe in.', ['Lifting your hips', 'Swinging'], 'Calves', 'q', 'knee');
make('seatedcalf', '50,26 50,38 54,50 62,62 50,68 68,68 68,90', '50,26 50,38 54,48 62,57 50,68 68,61 70,86', 'Raise your heels. Breathe out.', 'Lower into a gentle stretch. Breathe in.', ['Bouncing', 'Cutting the range short'], 'Feet', 'c', 'knee');
make('kickback', '54,18 54,30 64,40 74,44 48,54 50,73 50,92', '56,20 56,32 66,40 74,44 48,54 34,66 20,76', 'Drive your leg back. Breathe out.', 'Return under control. Breathe in.', ['Arching your lower back', 'Swinging the leg'], 'Hamstrings', 'q', 'hip');
make('revcrunch', '14,84 26,88 40,90 54,90 56,88 56,70 72,70', '14,84 26,88 40,90 54,90 54,80 40,66 50,52', 'Curl your hips up. Breathe out.', 'Lower slowly. Breathe in.', ['Swinging your legs', 'Pulling with your neck'], 'Hip flexors', 't', 'hip');
// Sideways spread (start, finish) for front-facing movements, by joint index.
const SPREAD = { pecdeck: { 2: [18, 0], 3: [24, -8] }, revdeck: { 2: [0, 18], 3: [-8, 24] }, crossover: { 2: [18, 4], 3: [26, -8] }, abduct: { 5: [-2, 14], 6: [-2, 14] }, adduct: { 5: [14, -2], 6: [14, -2] } };
for (const [k, v] of Object.entries({ pecdeck: [70, 20], revdeck: [70, 20], crossover: [70, 15], abduct: [75, 25], adduct: [75, 25] })) PATTERNS[k].view = v;
const variant = (name, base, start, finish) => { PATTERNS[name] = { ...PATTERNS[base], start, finish }; if (typeof CUES !== 'undefined') CUES[name] = CUES[base]; };
variant('inclinepush', 'pushup', '18,34 28,42 28,56 28,70 56,62 72,76 88,90', '20,52 30,58 44,62 28,70 56,72 72,81 88,90');
variant('kneepush', 'pushup', '18,46 28,54 28,72 28,90 52,72 68,90 84,74', '18,68 28,74 42,78 28,90 52,82 68,90 84,74');
variant('seatedcurl', 'curl', '50,24 50,36 52,50 56,63 48,68 68,68 68,92', '50,24 50,36 52,50 63,39 48,68 68,68 68,92');
// Equipment drawn per exercise.
// Fixed point each cable or band pulls from.
const points = s => s.split(' ').map(v => v.split(',').map(Number));
// view is [turn, tilt] in degrees. 0,0 is the original drawing.
function project([x, y, z], [turn, tilt]) {
  const a = turn * Math.PI / 180, t = tilt * Math.PI / 180, X = x - 50, Y = y - 50;
  const x1 = X * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - X * Math.sin(a);
  return [+x1.toFixed(1), +(Y * Math.cos(t) + z1 * Math.sin(t)).toFixed(1), z1 * Math.cos(t) - Y * Math.sin(t)];
}
const BACK_LEG = { march: ['50,72 50,92', '50,72 50,92'], seatedmarch: ['62,64 62,92', '62,64 62,92'], hipflexor: ['36,90 18,90', '38,90 18,90'], calfstretch: ['38,73 28,92', '40,74 28,92'], lunge: ['40,72 30,92', '44,88 24,92'], reverselunge: ['60,72 60,92', '36,88 16,92'] };
const PRESS = ['inclinepush', 'kneepush', 'armcircle', 'march', 'seatedmarch', 'shallow', 'squeeze', 'wallpush', 'hipcircle', 'neckturn', 'doorway', 'catcow', 'hipflexor', 'hamstretch', 'calfstretch', 'breathe', 'floorpress', 'kneelpull', 'sideplank', 'chestpress', 'facepull', 'pushup', 'hpush', 'incline', 'vpush', 'vpull', 'hpull', 'pallof', 'pullup', 'bbrow', 'onearmrow', 'thrust'];
const polar = (a, b) => [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.atan2(b[1] - a[1], b[0] - a[0])];
const lerp = (a, b, k) => a + (b - a) * k;
// Rotates a limb segment from its start angle to its finish angle.
function swing(root, a0, a1, b0, b1, k) {
  const [l0, t0] = polar(a0, a1), [l1, t1] = polar(b0, b1);
  const turn = Math.atan2(Math.sin(t1 - t0), Math.cos(t1 - t0)), l = lerp(l0, l1, k), t = t0 + turn * k;
  return [root[0] + l * Math.cos(t), root[1] + l * Math.sin(t)];
}
// Places an elbow or knee between two known ends without changing limb lengths.
function joint(root, end, from, to, i, k) {
  const l1 = lerp(polar(from[i[0]], from[i[1]])[0], polar(to[i[0]], to[i[1]])[0], k);
  const l2 = lerp(polar(from[i[1]], from[i[2]])[0], polar(to[i[1]], to[i[2]])[0], k);
  const bend = p => (p[i[2]][0] - p[i[0]][0]) * (p[i[1]][1] - p[i[0]][1]) - (p[i[2]][1] - p[i[0]][1]) * (p[i[1]][0] - p[i[0]][0]);
  const sign = Math.sign(Math.abs(bend(from)) > Math.abs(bend(to)) ? bend(from) : bend(to)) || 1;
  const [d, angle] = polar(root, end);
  const inner = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1))));
  return [root[0] + l1 * Math.cos(angle + sign * inner), root[1] + l1 * Math.sin(angle + sign * inner)];
}
// Builds both sides of the body with depth. Lateral raise is drawn from the front, so it is mirrored instead.
function body(key, k, name = '') {
  const g = PATTERNS[key], from = points(g.start), to = points(g.finish);
  const mix = (a, b, n) => a.map((v, i) => v + (b[i] - v) * n);
  const p = from.map((v, i) => mix(v, to[i], k));
  if (PRESS.includes(key)) p[2] = joint(p[1], p[3], from, to, [1, 2, 3], k);
  else { p[2] = swing(p[1], from[1], from[2], to[1], to[2], k); p[3] = swing(p[2], from[2], from[3], to[2], to[3], k); }
  if (['deadbug', 'legcurl', 'legext'].includes(key)) { p[5] = swing(p[4], from[4], from[5], to[4], to[5], k); p[6] = swing(p[5], from[5], from[6], to[5], to[6], k); }
  else p[5] = joint(p[4], p[6], from, to, [4, 5, 6], k);
  if (/goblet split/i.test(name)) { p[2] = [p[1][0] + 4, p[1][1] + 13]; p[3] = [p[1][0] + 9, p[1][1] + 5]; }
  const oneSide = key === 'deadbug' || key === 'birddog' || key === 'kickback' || /suitcase/i.test(name) && key !== 'carry' || /single|one.?arm/i.test(name);
  const side = s => {
    const q = key === 'carry' && s < 0 ? p.map(([x, y], i) => [i > 4 ? 100 - x : x, y]) : oneSide && s < 0 ? from : p;
    const at = (i, w) => SPREAD[key]?.[i] ? [q[i][0], q[i][1], s * (w + SPREAD[key][i][0] + (SPREAD[key][i][1] - SPREAD[key][i][0]) * k)] : key === 'fly' && (i === 2 || i === 3) ? [q[i][0], q[i][1], s * (w + k * (i === 2 ? 14 : 30))] : key === 'sideplank' && s < 0 && (i === 2 || i === 3) ? (i === 2 ? [(q[1][0] + q[4][0]) / 2 - 4, (q[1][1] + q[4][1]) / 2 - 13, 0] : [q[4][0] - 3, q[4][1] - 6, 0]) : (key === 'raise' || key === 'armcircle') ? [50 + s * (q[i][0] - 50 + w), q[i][1], 0] : [q[i][0], q[i][1], s * w];
    const [shoulder, elbow, hand, hip, knee, foot] = [at(1, 9), at(2, 11), at(3, 11), at(4, 6), at(5, 7), at(6, 7)];
    return { shoulder, elbow, hand, hip, knee, foot };
  };
  return { head: [p[0][0], p[0][1], 0], sides: [side(1), side(-1)], from };
}
const STANDING_UPPER = ['curl', 'vpush', 'raise', 'ext'];
// Equipment and posture come from the exercise itself: its equipment list and its name.
function setupFor(key, ex) {
  const has = g => ex.gear.includes(g), smith = /smith/i.test(ex.name), machine = has('machines');
  return { has, smith, machine, seated: STANDING_UPPER.includes(key) && ((machine && !smith) || /seated/i.test(ex.name)),
    onBack: (has('barbell') || smith) && ((key === 'squat' && !/front/i.test(ex.name)) || !!BACK_LEG[key] || /good morning/i.test(ex.name) || (key === 'calf' && smith)) };
}
const seatDrop = (key, ex) => setupFor(key, ex).seated ? 92 - (points(PATTERNS[key].start)[4][1] + 20) : 0;
export function diagram(key, at, id, view = [0, 0], ex = { gear: [], name: '' }) {
  const g = PATTERNS[key], k = at === 'start' ? 0 : at === 'finish' ? 1 : at;
  const { head, sides, from } = body(key, k, ex.name), [near, far] = sides, parts = [];
  const { has, smith, machine, seated, onBack } = setupFor(key, ex), oneArm = id === 'db-row';
  if (BACK_LEG[key]) {
    const leg = i => [0, 1].map(n => lerp(points(BACK_LEG[key][0])[i][n], points(BACK_LEG[key][1])[i][n], k));
    far.knee = [...leg(0), -7]; far.foot = [...leg(1), -7];
    if (key === 'reverselunge') far.foot[1] -= 8 * Math.sin(Math.PI * k); // the back foot lifts as it steps
  }
  if (seated) {
    const dy = seatDrop(key, ex);
    head[1] += dy;
    for (const s of sides) {
      for (const n of ['shoulder', 'elbow', 'hand', 'hip']) s[n] = [s[n][0], s[n][1] + dy, s[n][2]];
      const [x, y, z] = s.hip, front = (key === 'raise' || key === 'armcircle');
      const out = x > 50 ? 8 : -8; // knees apart, so the thighs read from the front
      s.knee = front ? [x + out, y + 7, 15] : [x + 18, y, z];
      s.foot = front ? [x + out, y + 21, 16] : [x + 20, y + 20, z];
    }
  }
  if (onBack) for (const s of sides) {
    const [x, y] = s.shoulder;
    s.elbow = [x - 5, y + 11, s.elbow[2]]; s.hand = [x + 2, y + 1, s.hand[2]];
  }
  if (id === 'band-pressdown') { far.elbow = [far.shoulder[0] + 13, far.shoulder[1] + 12, 4]; far.hand = [near.shoulder[0] + 7, near.shoulder[1] + 2, 16]; } // holds the band at the opposite shoulder
  if (key === 'sideplank') near.hand = [near.elbow[0], near.elbow[1], near.elbow[2] + 17]; // forearm flat on the floor, pointing forward
  if (oneArm) { far.elbow = [71, 60, -11]; far.hand = [74, 73, -11]; far.knee = [46, 73, -8]; far.foot = [26, 73, -8]; }
  if (ex.flip) for (const n of ['elbow', 'hand', 'knee', 'foot']) {
    const [a, b] = [near[n], far[n]];
    near[n] = [b[0], b[1], a[2]]; far[n] = [a[0], a[1], b[2]];
  }
  const angle = k * 2 * Math.PI;
  if (key === 'armcircle') for (const s of sides) for (const [n, r] of [['elbow', 3], ['hand', 7]]) s[n] = [s[n][0], s[n][1] + r * Math.sin(angle), s[n][2] + r * (Math.cos(angle) - 1)];
  if (key === 'hipcircle') for (const s of sides) for (const [n, r] of [['hip', 7], ['knee', 3]]) s[n] = [s[n][0] + r * Math.cos(angle), s[n][1], s[n][2] + r * Math.sin(angle)];
  const line = (a, b, color, width, bias = 0) => {
    const p = project(a, view), q = project(b, view);
    parts.push([(p[2] + q[2]) / 2 + bias, `<path d="M${p[0]},${p[1]}L${q[0]},${q[1]}" stroke="var(--${color})" stroke-width="${width}"/>`]);
  };
  const dot = (c, r, fill, bias = 0) => { const p = project(c, view); parts.push([p[2] + bias, `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="var(--${fill})"/>`]); };
  // Weight plates are rings so the body stays visible behind them.
  const plate = c => { const p = project(c, view); parts.push([p[2], `<circle cx="${p[0]}" cy="${p[1]}" r="8" stroke="var(--text)" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="2" fill="var(--text)"/>`]); };
  const post = (x, y, z = 0) => line([x, y, z], [x, 95, z], 'line', 3, -40);
  const pad = (a, b, width = 7) => line(a, b, 'line', width, -30);
  for (const z of [-24, -12, 0, 12, 24]) line([4, 95, z], [96, 95, z], 'line', .8, -200);
  for (const x of [4, 27, 50, 73, 96]) line([x, 95, -24], [x, 95, 24], 'line', .8, -200);
  const [sx, sy] = near.shoulder, [hx, hy] = near.hip;
  if (/box squat/i.test(ex.name)) { pad([26, 76, 0], [44, 76, 0], 9); post(30, 76); post(40, 76); }
  if (/hack|pendulum/i.test(ex.name)) { pad([sx - 8, sy, 0], [hx - 8, hy, 0], 7); line([14, 95, 0], [46, 18, 0], 'line', 3, -40); }
  if (key === 'incline' || ((key === 'hpush' || key === 'fly' || key === 'skull') && has('bench'))) {
    const a = [from[1][0] - 10, from[1][1] + (key === 'incline' ? -4 : 7), 0], b = [from[4][0] + 3, from[4][1] + 7, 0];
    pad(a, b, 9); post(a[0], a[1]); post(b[0], b[1]);
  }
  if (seated || id === 'sit-stand' || ['seatedmarch', 'hamstretch', 'vpull', 'hpull', 'legcurl', 'legext', 'legpress', 'chestpress'].includes(key)) {
    const [x, y] = id === 'sit-stand' ? [34, 72] : [hx, hy + 7];
    pad([x - 9, y, 0], [x + 9, y, 0]); post(x, y);
    if ((seated && machine) || ['chestpress', 'legext', 'legcurl', 'legpress'].includes(key)) pad([sx - 7, sy, 0], [hx - 7, hy + 5, 0], 6);
  }
  if (key === 'thrust') { const y = from[1][1] + 9; for (const z of [-12, 12]) pad([8, y, z], [27, y, z], 9); pad([17, y, -12], [17, y, 12], 9); post(17, y); }
  if (key === 'hpull' && /chest/i.test(ex.name)) { pad([sx + 9, sy + 5, 0], [hx + 10, hy - 6, 0]); post(hx + 10, hy - 6); }
  if (['wallpush', 'calfstretch', 'doorway'].includes(key)) post(key === 'doorway' ? 62 : 77, 14);
  if (oneArm) { pad([28, 79, -10], [84, 79, -10], 7); post(34, 79, -10); post(78, 79, -10); }
  if (key === 'vpull' && id !== 'band-pulldown') { const [x, y] = near.knee; pad([x - 4, y - 9, -14], [x - 4, y - 9, 14]); post(78, -10); line([78, -10, 0], [56, -10, 0], 'line', 3, -40); }
  if (key === 'legpress') {
    const [x, y] = near.foot, a = Math.atan2(y - hy, x - hx), cx = x + 5 * Math.cos(a), cy = y + 5 * Math.sin(a);
    const end = d => [cx - d * Math.sin(a), cy + d * Math.cos(a)];
    for (const z of [-13, 13]) line([...end(-12), z], [...end(12), z], 'text', 4);
    for (const d of [-12, 12]) line([...end(d), -13], [...end(d), 13], 'text', 4);
    line([cx, cy, 0], [cx, 95, 0], 'line', 3, -40);
  }
  if (key === 'legext' || key === 'legcurl') line([near.foot[0], near.foot[1], -13], [near.foot[0], near.foot[1], 13], 'text', 7, 14);
  if (key === 'calf') {
    pad([near.foot[0] + 3, 95, -12], [near.foot[0] + 3, 95, 12], 6);
    if (machine && !smith) { for (const z of [-11, 11]) pad([sx - 6, sy - 6, z], [sx + 6, sy - 6, z], 6); post(sx - 14, sy - 6); pad([sx - 14, sy - 6, 0], [sx, sy - 6, 0], 3); }
  }
  if (key === 'dip') { const [x, y] = near.hand; for (const z of [-16, 16]) { line([x - 13, y, z], [x + 13, y, z], 'text', 3); post(x - 11, y, z); } }
  if (key === 'lyingcurl') { pad([22, 74, 0], [68, 74, 0], 7); post(30, 74); post(62, 74); }
  if (['pecdeck', 'revdeck', 'abduct', 'adduct', 'seatedcalf'].includes(key)) { pad([40, 74, 0], [58, 74, 0]); post(50, 74); }
  if (key === 'inclinepush') { pad([18, 74, 0], [38, 74, 0], 7); post(20, 74); post(36, 74); }
  if (key === 'seatedcurl') {
    pad([38, 75, 0], [58, 75, 0]); post(48, 75);
    if (/preacher/i.test(ex.name)) { pad([52, 46, 0], [64, 62, 0], 6); post(62, 62); }
    if (/incline/i.test(ex.name)) { pad([40, 34, 0], [42, 68, 0], 6); }
  }
  if (/belt squat/i.test(ex.name)) line(near.hip, [near.hip[0], 95, 0], 'text', 2);
  if (key === 'pullup' || key === 'legraise') {
    const [x, y] = near.hand;
    line([x, y, -28], [x, y, 28], 'text', 3); for (const z of [-28, 28]) post(x, y, z);
    if (machine) { const [kx, ky] = near.knee; pad([kx - 9, ky + 5, 0], [kx + 7, ky + 5, 0]); post(kx, ky + 5); }
  }
  const pivot = machine && !smith && { chestpress: [28, 20], vpush: [26, hy - 22], hpull: [96, 88], incline: [16, 34], curl: [74, 66], vpull: [56, -10] }[key];
  if (pivot) { line([...pivot, 0], near.hand, 'muted', 2.5, -5); if (key !== 'vpull') post(pivot[0], pivot[1]); }
  if (machine && key === 'thrust') { pad([near.hand[0], near.hand[1], -14], [near.hand[0], near.hand[1], 14], 8); line([near.hand[0], near.hand[1], -14], [near.hand[0], near.hand[1], 14], 'text', 5, 8); line([near.hand[0], near.hand[1], 0], [near.hand[0] + 24, 92, 0], 'muted', 2.5, -5); }
  if (machine && (key === 'raise' || key === 'armcircle')) { for (const s of sides) dot(s.elbow, 6, 'line', 3); post(hx, hy, -12); }
  for (const s of sides) {
    for (const [n, a, b, w] of [['q', s.hip, s.knee, 11.5], ['c', s.knee, s.foot, 8.5], ['u', s.shoulder, s.elbow, 8], ['f', s.elbow, s.hand, 6.5]]) line(a, b, g.hot.includes(n) ? 'accent' : 'muted', w);
    dot(s.hand, 3, 'muted');
    if (['hangsquat', 'chestgm', 'pullthrough', 'squat', 'lunge', 'reverselunge', 'onearmrow', 'hinge', 'raise', 'curl', 'pushdown', 'ext', 'vpush', 'pallof', 'calf', 'bbrow', 'thrust', 'facepull', 'shrug', 'front'].includes(key)) {
      const [x, y, z] = s.foot;
      line(s.foot, (key === 'raise' || key === 'armcircle') ? [x, y, z + 7] : [x + 7, key === 'calf' ? 93 : y, z], 'muted', 5);
    }
  }
  const torso = g.hot.includes('t') ? 'accent' : 'muted';
  const chest = [near.shoulder, far.shoulder, far.hip, near.hip].map(c => project(c, view));
  parts.push([chest.reduce((sum, c) => sum + c[2], 0) / 4, `<path d="M${chest.map(c => `${c[0]},${c[1]}`).join('L')}Z" fill="var(--${torso})" stroke="var(--${torso})" stroke-width="9" stroke-linejoin="round"/>`]);
  line([sx, sy, 0], head, 'muted', 5);
  dot(head, 7, 'muted');
  if (key === 'neckturn') {
    const turn = (k * 2 - 1) * .9;
    dot([head[0] + 7 * Math.cos(turn), head[1], 7 * Math.sin(turn)], 2.6, 'text', 20);
    line([sx, sy, 0], [head[0], head[1] + 6, 0], 'accent', 6, 9);
  }
  if (smith) for (const z of [-30, 30]) line([onBack ? sx - 3 : near.hand[0], -10, z], [onBack ? sx - 3 : near.hand[0], 95, z], 'line', 2.5, -40);
  if (has('barbell') || smith) {
    const [x, y] = onBack ? [sx - 3, sy] : key === 'bridge' ? [hx, hy - 6] : near.hand;
    line([x, y, -25], [x, y, 25], 'text', 2.5, 4);
    for (const z of [-23, 23]) plate([x, y, z]);
  }
  if (has('dumbbells')) {
    const bell = ([x, y, z], axis) => {
      const ends = [-6, 6].map(d => [x + (axis === 0 ? d : 0), y + (axis === 1 ? d : 0), z + (axis === 2 ? d : 0)]);
      line(...ends, 'text', 2.5, axis === 1 ? 14 : 4);
      for (const e of ends) dot(e, 3.2, 'text', axis === 1 ? 14 : 4);
    };
    if ((key === 'squat' && /goblet|sumo/i.test(ex.name)) || /goblet split/i.test(ex.name)) bell([near.hand[0] + 2, near.hand[1], 0], 1);
    else for (const s of oneArm || /single.arm|one.arm/i.test(ex.name) ? [near] : sides) bell(s.hand, /hammer|neutral/i.test(ex.name) ? 0 : 2);
  }
  if (has('bands') && key === 'bridge') line(near.knee, far.knee, 'text', 3, 8);
  else if (has('cables') || has('bands')) {
    const band = has('bands'), color = 'text', width = band ? 2.4 : 1.2;
    const fixed = { kickback: [84, 90], lyingcurl: [92, 84], straightarm: [80, 0], crunch: [62, -6], curl: [80, 93], vpush: [22, 93], pushdown: [70, 0], ext: [14, 88], vpull: [56, -10], hpull: [96, 48], facepull: [96, 22], hpush: [8, 86], incline: [8, 90], front: [18, 93], hinge: [8, 90], pullthrough: [10, 80], kneelpull: [56, -10], floorpress: [8, 86], chestpress: [10, 40] }[key];
    if (id === 'band-pulldown' || id === 'band-pressdown') line(near.hand, far.hand, color, width);
    else sides.forEach((s, i) => {
      if (i && !['raise', 'pallof', 'crossover'].includes(key)) return;
      let a = fixed && [...fixed, 0];
      if ((key === 'raise' || key === 'armcircle')) a = band ? s.foot : [50 - (i ? -24 : 24), 93, 0];
      else if (key === 'pallof') a = [56, 40, -40];
      else if (key === 'crossover') a = [46, 2, i ? -44 : 44];
      else if (key === 'pullup') a = near.hand;
      else if (band && !['kickback', 'lyingcurl', 'straightarm', 'crunch', 'pushdown', 'pullthrough', 'kneelpull', 'floorpress', 'ext', 'vpull', 'hpull', 'facepull', 'hpush', 'incline'].includes(key)) a = s.foot;
      if (!a) return;
      line(a, key === 'pullup' ? near.knee : s.hand, color, width, 3);
      if (key !== 'pullup' && a !== s.foot) { dot(a, 3, color); if (a[1] > 0 && a[1] < 94) post(a[0], a[1], a[2]); }
    });
  }
  const art = parts.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  return `<svg viewBox="-60 -66 120 130" role="img" aria-label="Movement diagram" fill="none" stroke-linecap="round">${art}</svg>`;
}
// Dashed path of the point that travels farthest, pointing where it is going.
function arrow(key, back, view, drop) {
  const g = PATTERNS[key], from = points(g.start), to = points(g.finish);
  const far = from.map((v, i) => Math.hypot(to[i][0] - v[0], to[i][1] - v[1]));
  const i = far.indexOf(Math.max(...far));
  if (far[i] < 4) return '';
  const z = (key === 'raise' || key === 'armcircle') ? 0 : 14;
  const [a, b] = (back ? [to[i], from[i]] : [from[i], to[i]]).map(p => project([p[0], p[1] + drop, z], view));
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const wing = d => [b[0] - 7 * Math.cos(angle + d), b[1] - 7 * Math.sin(angle + d)];
  return `<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="var(--text)" stroke-width="1.2" stroke-dasharray="3 4"/><path d="M${wing(.5)}L${b[0]},${b[1]}L${wing(-.5)}" stroke="var(--text)" stroke-width="1.8"/>`;
}
const MOVE = 1800, HOLD = 700, LOOP = 2 * (MOVE + HOLD);
export let mountGuide = () => {};
if (typeof document !== 'undefined') {
  let dialog, key, id, frame = 0, clock = 0, last = null, playing = false, view = [30, 10], rate = 1, drag = null, kit;
  const VIEWS = { Side: [0, 0], Angle: [40, 15], Front: [90, 0], Top: [0, 85] };
  const turnTo = (turn, tilt) => { view = [turn % 360, Math.max(-10, Math.min(85, tilt))]; draw(); };
  const find = s => dialog.querySelector(s);
  const draw = () => {
    const time = clock % LOOP, back = time >= MOVE + HOLD;
    const step = Math.min(1, (back ? time - MOVE - HOLD : time) / MOVE);
    const ease = (1 - Math.cos(Math.PI * step)) / 2;
    find('.guide-figure').innerHTML = diagram(key, back ? 1 - ease : ease, id, view, /march/.test(key) && Math.floor(clock / LOOP) % 2 ? { ...kit, flip: true } : kit).replace('</svg>', arrow(key, back, view, seatDrop(key, kit)) + '</svg>');
    const cue = key === 'plank' ? CUES[key][0] : `${back ? 2 : 1} of 2: ${CUES[key][back ? 1 : 0]}`;
    if (find('.guide-cue').textContent !== cue) find('.guide-cue').textContent = cue;
  };
  const tick = now => {
    if (!playing || !dialog.isConnected) return;
    clock += last === null ? 0 : (now - last) * rate;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  const play = on => {
    cancelAnimationFrame(frame);
    playing = on && key !== 'plank';
    last = null;
    find('[data-play]').textContent = playing ? 'Pause' : 'Play';
    find('[data-play]').hidden = key === 'plank';
    if (playing) frame = requestAnimationFrame(tick);
  };
  const show = (ex, host, level = '') => {
    play0();
    if (host) dialog = host; else if (dialog && !dialog.showModal) dialog = null;
    const look = ex.look || ex.id;
    const [pattern, setup] = ex.step ? [ex.move, ex.setup] : GUIDES[ex.id];
    const shape = ex.step ? pattern : patternFor(ex, pattern), g = PATTERNS[shape];
    kit = ex;
    [key, id, clock, view, rate] = [shape, look, 0, g.view || [30, 10], ex.slow ? .5 : 1];
    if (!host) {
      dialog = document.body.appendChild(document.createElement('dialog'));
      dialog.className = 'guide-dialog';
      dialog.setAttribute('aria-labelledby', 'guideTitle');
      dialog.addEventListener('close', () => play(false));
    }
    const list = items => items.map(i => `<li>${i}</li>`).join('');
    dialog.innerHTML = `${host ? '' : `<form method="dialog"><h2 id="guideTitle">${ex.name}</h2><button class="button button-secondary">Close</button></form>`}
      ${ex.step ? `<p><strong>Target: ${ex.muscle}</strong></p>` : `<p aria-label="${ex.rating} out of 5 stars">${'★'.repeat(ex.rating)}${'☆'.repeat(5 - ex.rating)} ${level}</p>`}
      <p class="guide-cue"></p><div class="guide-figure" tabindex="0" aria-label="Figure. Drag or use arrow keys to rotate."></div>
      <p class="muted">Drag the figure to rotate it.</p>
      <div class="guide-views">${Object.keys(VIEWS).map(v => `<button type="button" class="button button-secondary" data-angle="${v}">${v}</button>`).join('')}<button type="button" class="button button-secondary" data-slow aria-pressed="false">Slow</button></div>
      <p class="muted guide-key">Colored body parts are working. The arrow shows which way to move.</p>
      <button type="button" class="button button-primary guide-play" data-play></button>
      ${ex.step ? `<h3>How to do it</h3><ol>${list(g.steps)}</ol><h3>Do not</h3><ul>${list(g.avoid)}</ul>` : `<h3>Get into position</h3><p>${setup}</p><h3>Do not</h3><ul>${list(g.avoid)}</ul>
      <h3>More tips</h3><ul>${list(g.steps)}</ul>
      <h3>Muscles</h3><p>Main: ${ex.muscle}. Also: ${g.second}.</p><p class="muted">Stop if you feel sharp pain.</p>`}`;
    const figure = find('.guide-figure');
    figure.onpointerdown = e => { drag = [e.clientX, e.clientY]; figure.setPointerCapture(e.pointerId); };
    figure.onpointerup = figure.onpointercancel = () => { drag = null; };
    figure.onpointermove = e => { if (!drag) return; turnTo(view[0] + (e.clientX - drag[0]) * .8, view[1] + (e.clientY - drag[1]) * .5); drag = [e.clientX, e.clientY]; };
    figure.onkeydown = e => { const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (d) { e.preventDefault(); turnTo(view[0] + d[0], view[1] + d[1]); } };
    draw();
    if (!host) dialog.showModal();
    play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  const play0 = () => { cancelAnimationFrame(frame); playing = false; };
  mountGuide = show;
  document.addEventListener('click', async event => {
    if (event.target.closest('[data-play]')) return play(!playing);
    const preset = event.target.closest('[data-angle]');
    if (preset) return turnTo(...VIEWS[preset.dataset.angle]);
    const slow = event.target.closest('[data-slow]');
    if (slow) { rate = rate === 1 ? .4 : 1; return slow.setAttribute('aria-pressed', rate !== 1); }
    const opener = event.target.closest('[data-guide]');
    if (opener) dialog = null;
    if (!opener) return;
    const { getExerciseLibrary } = await import('./engine.js');
    const all = getExerciseLibrary({ equipmentInventory: ['barbell', 'dumbbells', 'machines', 'cables', 'bench', 'rack', 'bands', 'bodyweight'], issues: [] });
    const wanted = opener.dataset.guide || document.querySelector('#builderExerciseSelect').value;
    const ex = all.find(e => e.id === wanted || e.name === wanted);
    if (!ex) return;
    if (ex.custom) {
      const note = document.body.appendChild(document.createElement('dialog'));
      note.className = 'guide-dialog';
      note.innerHTML = `<form method="dialog"><h2>${ex.name}</h2><button class="button button-secondary">Close</button></form><p>This is your own exercise, so it has no animation.</p>`;
      note.addEventListener('close', () => note.remove());
      return note.showModal();
    }
    show(ex);
  });
}
