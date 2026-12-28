// Offline form guides and stick-figure diagrams. No network, no dependencies.
// Pose: head, shoulder, elbow, hand, hip, knee, foot as x,y pairs. hot: t torso, u upper arm, f forearm, q thigh, c shin.
const P = (hot, joint, start, finish, steps, avoid, second) => ({ hot, joint, start, finish, steps, avoid, second });
export const PATTERNS = {
  fly: P('tu', 'shoulder', '14,64 26,68 26,52 26,36 58,68 72,66 76,90', '14,64 26,68 28,69 30,60 58,68 72,66 76,90', ['Keep a soft bend in your elbows.', 'Open only as far as is comfortable.', 'Squeeze your chest to bring the weights together.'], ['Straightening or locking the elbows', 'Dropping below a comfortable stretch'], 'Front shoulders'),
  sideplank: P('t', 'hip', '18,58 28,64 28,90 42,91 56,86 72,89 90,91', '18,58 28,64 28,90 42,91 58,74 74,82 90,91', ['Put your elbow under your shoulder.', 'Lift until your body is one straight line.', 'Hold, breathe, then switch sides.'], ['Hips rolling forward or back', 'Sinking into the shoulder'], 'Glutes, shoulders'),
  pullup: P('tu', 'shoulder', '45,30 48,40 49,24 50,8 48,66 50,80 42,92', '43,9 46,20 60,22 50,8 46,46 48,64 38,76', ['Hang with straight arms and brace.', 'Pull your elbows down toward your ribs until your chin clears the bar.', 'Lower all the way under control.'], ['Swinging or kicking', 'Stopping short of straight arms'], 'Biceps, core'),
  bbrow: P('tu', 'back', '77,38 66,42 65,57 64,72 42,56 52,72 50,92', '77,38 66,42 52,42 58,53 42,56 52,72 50,92', ['Hinge to a flat back with soft knees.', 'Pull the bar to your lower ribs.', 'Lower until your arms are straight.'], ['Lower back rounding', 'Standing up to move the weight'], 'Biceps, lower back'),
  thrust: P('qt', 'hip', '14,60 24,66 34,76 46,80 46,84 66,68 72,90', '14,60 24,66 36,66 49,61 50,66 70,68 72,90', ['Rest your upper back on the bench, bar across your hips.', 'Drive through your heels until your torso is level.', 'Lower your hips with control.'], ['Arching your lower back at the top', 'Pushing through your toes'], 'Hamstrings, core'),
  chestpress: P('tuf', 'shoulder', '42,29 44,40 34,51 49,50 44,68 64,68 66,90', '42,29 44,40 59,43 74,41 44,68 64,68 66,90', ['Sit back with the handles level with your chest.', 'Press forward until your arms are nearly straight.', 'Bring the handles back under control.'], ['Shoulders rolling forward', 'Locking your elbows hard'], 'Triceps, front shoulders'),
  facepull: P('tu', 'shoulder', '50,17 50,29 65,33 80,28 50,53 50,72 50,92', '50,17 50,29 38,24 52,19 50,53 50,72 50,92', ['Stand tall with your arms reaching to the anchor.', 'Pull toward your forehead with elbows high and wide.', 'Return slowly.'], ['Elbows dropping', 'Leaning back'], 'Upper back, rear shoulders'),
  legext: P('q', 'knee', '40,30 42,42 46,56 52,68 46,68 66,68 66,89', '40,30 42,42 46,56 52,68 46,68 66,68 87,66', ['Line your knees up with the machine pivot.', 'Straighten your legs without kicking.', 'Lower slowly.'], ['Swinging the weight', 'Hips lifting off the seat'], 'Front of the thighs'),
  shrug: P('t', 'shoulder', '50,18 50,31 50,46 50,61 50,56 50,74 50,92', '50,13 50,26 50,41 50,56 50,56 50,74 50,92', ['Stand tall with straight arms.', 'Lift your shoulders straight up toward your ears.', 'Lower fully.'], ['Rolling your shoulders', 'Bending your elbows to lift'], 'Upper back'),
  front: P('u', 'shoulder', '50,17 50,29 51,44 52,59 50,53 50,72 50,92', '50,17 50,29 65,30 81,29 50,53 50,72 50,92', ['Stand tall with the weight in front of your thighs.', 'Raise to shoulder height with soft elbows.', 'Lower slowly.'], ['Swinging your back', 'Lifting above shoulder height'], 'Front shoulders'),
  deadlift: P('qgt', 'back', '50,17 50,29 51,44 52,58 50,52 50,72 50,92', '72,48 60,53 58,69 57,85 36,66 57,70 50,92', ['Start with the bar over mid foot and brace.', 'Push the floor away and stand tall.', 'Send hips back and lower the bar to the floor.'], ['Lower back rounding', 'Bar drifting away from your legs'], 'Glutes, hamstrings, back'),
  squat: P('qt', 'knee', '50,15 50,27 58,36 54,27 50,52 52,72 50,92', '58,33 52,43 62,50 58,42 36,68 60,70 50,92', ['Inhale and brace, then sit hips back and down.', 'Keep knees tracking over toes and feet flat.', 'Exhale as you drive up through the whole foot.'], ['Knees caving inward', 'Lower back rounding or heels lifting'], 'Glutes, core'),
  legpress: P('qu', 'knee', '18,42 24,52 30,66 36,74 40,78 54,56 74,50', '18,42 24,52 30,66 36,74 40,78 62,66 84,54', ['Lower the platform under control while inhaling.', 'Stop before your hips curl off the pad.', 'Exhale and press without locking your knees hard.'], ['Hips lifting off the seat', 'Knees snapping straight'], 'Glutes, hamstrings'),
  lunge: P('q', 'knee', '50,17 50,29 50,42 50,54 50,54 62,72 68,92', '50,30 50,42 50,55 50,67 50,68 68,72 68,92', ['Inhale and drop the back knee straight down.', 'Keep your front foot flat and torso tall.', 'Exhale and push through the front foot.'], ['Front knee collapsing inward', 'Bouncing the back knee on the floor'], 'Hamstrings, core'),
  hinge: P('qt', 'hip', '50,15 50,27 52,41 53,55 50,53 51,72 50,92', '76,39 66,45 64,59 62,72 38,55 50,73 50,92', ['Inhale, brace and push hips back with soft knees.', 'Keep the weight close to your legs.', 'Exhale and drive hips forward to stand tall.'], ['Rounding the back', 'Leaning back hard at the top'], 'Glutes, back'),
  bridge: P('q', 'hip', '14,86 24,86 36,89 48,89 52,86 66,68 74,90', '14,86 24,86 36,89 48,89 50,70 68,68 74,90', ['Exhale and lift hips by squeezing your glutes.', 'Pause with shoulders, hips and knees in line.', 'Inhale and lower slowly.'], ['Arching the lower back', 'Pushing through your toes'], 'Hamstrings, core'),
  hpush: P('tu', 'elbow', '14,64 26,68 26,52 26,36 58,68 72,66 76,90', '14,64 26,68 38,78 32,62 58,68 72,66 76,90', ['Inhale and lower with elbows angled toward your ribs.', 'Touch or stop at a pain-free depth.', 'Exhale and press up until arms are straight.'], ['Elbows flared straight out', 'Wrists bent back'], 'Triceps, front shoulders'),
  incline: P('tu', 'elbow', '22,36 30,46 32,32 34,18 52,70 70,68 74,92', '22,36 30,46 42,60 42,44 52,70 70,68 74,92', ['Inhale and lower the weights beside your upper chest.', 'Keep shoulder blades against the bench.', 'Exhale and press up and slightly together.'], ['Elbows flared wide', 'Bench set so steep it becomes a shoulder press'], 'Front shoulders, triceps'),
  pushup: P('tu', 'elbow', '18,46 28,54 28,72 28,90 56,68 72,78 88,90', '18,68 28,74 42,78 28,90 56,80 72,84 88,90', ['Make one straight line from head to heels.', 'Inhale and lower your chest between your hands.', 'Exhale and push the floor away.'], ['Hips sagging', 'Elbows flared straight out'], 'Triceps, core'),
  vpush: P('u', 'elbow', '50,19 50,31 58,42 58,28 50,56 50,74 50,92', '48,20 50,31 52,17 52,4 50,56 50,74 50,92', ['Squeeze glutes and brace.', 'Exhale and press up, moving your head through at the top.', 'Inhale and lower to your collarbone.'], ['Arching your lower back', 'Forcing a painful overhead range'], 'Triceps, upper chest'),
  vpull: P('tu', 'elbow', '48,34 50,46 52,30 54,14 50,72 68,72 68,92', '48,34 50,46 60,58 56,42 50,72 68,72 68,92', ['Set shoulders down before you bend your arms.', 'Exhale and pull elbows toward your ribs.', 'Inhale and let the bar rise under control.'], ['Pulling behind the neck', 'Swinging your torso'], 'Biceps, rear shoulders'),
  hpull: P('tu', 'elbow', '42,28 44,40 60,46 76,48 40,68 60,72 66,92', '42,28 44,40 32,54 50,52 40,68 60,72 66,92', ['Keep your chest tall and neck relaxed.', 'Exhale and draw elbows back.', 'Inhale and reach forward slowly.'], ['Shrugging toward your ears', 'Jerking with your lower back'], 'Biceps, rear shoulders'),
  raise: P('u', 'shoulder', '50,18 50,30 55,44 57,58 50,56 50,74 50,92', '50,18 50,30 66,31 81,32 50,56 50,74 50,92', ['Raise arms out to the side with soft elbows, exhaling.', 'Stop about level with your shoulders.', 'Inhale and lower slowly.'], ['Swinging the weights', 'Shrugging'], 'Upper traps'),
  curl: P('f', 'elbow', '50,16 50,28 50,43 53,57 50,54 50,73 50,92', '50,16 50,28 50,43 60,31 50,54 50,73 50,92', ['Keep elbows by your sides.', 'Exhale and curl without moving your torso.', 'Inhale and lower until arms are nearly straight.'], ['Swinging your hips', 'Wrists folding back'], 'Forearms'),
  pushdown: P('u', 'elbow', '52,16 50,28 50,43 64,34 48,54 49,73 48,92', '52,16 50,28 50,43 53,58 48,54 49,73 48,92', ['Pin elbows to your sides.', 'Exhale and straighten your arms.', 'Inhale and return until you feel control slipping, no higher.'], ['Elbows drifting forward', 'Leaning your weight on the handle'], 'Forearms'),
  ext: P('u', 'elbow', '50,19 50,31 54,16 42,24 50,56 50,74 50,92', '50,19 50,31 54,16 56,3 50,56 50,74 50,92', ['Brace with upper arms pointing up.', 'Inhale and lower behind your head in a comfortable range.', 'Exhale and straighten your elbows.'], ['Elbows flaring wide', 'Arching your lower back'], 'Forearms'),
  legcurl: P('q', 'knee', '26,26 30,38 36,52 46,60 34,66 58,66 82,66', '26,26 30,38 36,52 46,60 34,66 58,66 56,90', ['Line your knees up with the machine pivot.', 'Exhale and pull your heels down and back.', 'Inhale and return slowly.'], ['Hips lifting off the seat', 'Letting the stack slam'], 'Calves'),
  calf: P('c', 'knee', '50,16 50,28 52,42 52,55 50,54 50,73 50,92', '50,9 50,21 52,35 52,48 50,47 50,66 52,85', ['Stand tall and hold support if needed.', 'Exhale and rise onto the balls of your feet.', 'Pause, then inhale and lower slowly.'], ['Bouncing', 'Ankles rolling outward'], 'Feet'),
  deadbug: P('t', 'hip', '18,82 30,84 30,70 30,56 56,84 56,66 72,66', '18,82 30,84 18,76 6,72 56,84 74,78 92,76', ['Press your lower back gently into the floor.', 'Exhale and extend the opposite arm and leg.', 'Inhale, return and switch sides.'], ['Lower back lifting', 'Holding your breath'], 'Hip flexors'),
  pallof: P('t', 'elbow', '50,16 50,28 46,42 56,40 50,54 50,73 50,92', '50,16 50,28 64,38 80,38 50,54 50,73 50,92', ['Stand side-on to the cable and brace.', 'Exhale and press your hands straight out.', 'Resist turning, then return and breathe.'], ['Hips or shoulders rotating', 'Shrugging'], 'Glutes, shoulders'),
  plank: P('t', 'shoulder', '18,66 28,72 28,90 14,91 56,77 72,83 88,90', '18,66 28,72 28,90 14,91 56,77 72,83 88,90', ['Stack elbows under shoulders.', 'Squeeze glutes and hold a straight line.', 'Breathe slowly; end the set when form slips.'], ['Hips sagging or piking', 'Holding your breath'], 'Shoulders, glutes')
};
// id: [pattern, setup]
export const GUIDES = {
  'db-fly': ['fly', 'Lie on a bench, feet planted, light dumbbells above your chest, palms facing.'],
  'side-plank': ['sideplank', 'Lie on your side, forearm down, feet stacked. Bend your knees to make it easier.'],
  deadlift: ['deadlift', 'Feet hip width, bar over mid foot, grip just outside your legs.'],
  'band-face-pull': ['facepull', 'Anchor the band at face height and step back.'],
  'leg-extension': ['legext', 'Pad just above your ankles, back against the seat.'],
  'bb-shrug': ['shrug', 'Grip just outside your thighs.'],
  'db-shrug': ['shrug', 'Weights at your sides.'],
  'db-front-raise': ['front', 'Weights in front of your thighs, palms down.'],
  'cable-front-raise': ['front', 'Face away from a low pulley.'],
  'pull-up': ['pullup', 'Grip a little wider than your shoulders.'],
  'bb-row': ['bbrow', 'Bar over mid foot, hands just outside your knees.'],
  'hip-thrust': ['thrust', 'Bench at about knee height, bar padded over your hips.'],
  bench: ['hpush', 'Lie with eyes under the bar, feet planted, grip just wider than shoulders, shoulder blades back.'],
  'machine-press': ['chestpress', 'Set the seat so handles meet mid chest; back on the pad, feet flat.'],
  'db-floor-press': ['hpush', 'Lie on the floor, knees bent, weights over your chest, wrists stacked.'],
  pushup: ['pushup', 'Hands slightly wider than shoulders, feet hip width, glutes and abs tight.'],
  'incline-db': ['incline', 'Bench at about 30 degrees, feet planted, weights over your upper chest.'],
  'lat-pulldown': ['vpull', 'Thighs under the pad, grip just wider than shoulders, lean back slightly.'],
  'chest-row': ['hpull', 'Chest on the pad, feet planted, grip about shoulder width.'],
  'db-row': ['bbrow', 'One hand and knee on a bench, back flat, other foot out for balance.'],
  'band-row': ['hpull', 'Anchor the band securely at chest height; step back to light tension, knees soft.'],
  ohp: ['vpush', 'Feet hip width, bar at collarbone, grip just outside shoulders.'],
  lateral: ['raise', 'Stand tall, weights at your sides, elbows soft. The diagram shows one side from the front.'],
  'face-pull': ['facepull', 'Rope at face height, step back, palms in; pull toward your eyebrows with elbows high.'],
  squat: ['squat', 'Bar on upper back, not neck; feet shoulder width, toes slightly out. Set the rack safeties.'],
  'leg-press': ['legpress', 'Back and hips flat on the pad, feet shoulder width mid platform.'],
  goblet: ['squat', 'Hold one dumbbell at your chest, elbows down, feet shoulder width.'],
  'split-squat': ['lunge', 'Long stride stance, feet hip width apart, weights at your sides.'],
  'sit-stand': ['squat', 'Sit near the front of a sturdy chair, feet hip width and slightly back.'],
  rdl: ['hinge', 'Stand with the bar at your thighs, hands just outside hips, feet hip width.'],
  'db-rdl': ['hinge', 'Dumbbells in front of your thighs, feet hip width, knees soft.'],
  'glute-bridge': ['bridge', 'Lie on your back, knees bent, heels hip width and close to your hips.'],
  'leg-curl': ['legcurl', 'Back on the pad, thigh pad snug, ankle pad just above your heels.'],
  calf: ['calf', 'Feet hip width, weight on the balls of your feet. Hold a wall.'],
  curl: ['curl', 'Stand tall, palms forward, dumbbells at your sides.'],
  'cable-curl': ['curl', 'Low pulley, stand close, palms up, elbows at your ribs.'],
  pressdown: ['pushdown', 'High pulley, small forward lean, elbows bent at your sides.'],
  'db-extension': ['ext', 'Hold one dumbbell overhead with both hands, ribs down.'],
  deadbug: ['deadbug', 'Lie on your back, arms up, hips and knees at 90 degrees.'],
  pallof: ['pallof', 'Cable at chest height, feet shoulder width, handle at your breastbone.'],
  plank: ['plank', 'Forearms down, elbows under shoulders, legs straight. A held position, so start and finish match.']
};
// Plain cue while moving start to finish, then while moving back.
export const CUES = {
  fly: ['Open your arms wide. Breathe in.', 'Bring the weights together. Breathe out.'], sideplank: ['Lift your hips. Breathe out.', 'Lower with control. Breathe in.'],
  deadlift: ['Stand up with the bar', 'Lower it to the floor'],
  chestpress: ['Press the handles forward', 'Bring them back slowly'], facepull: ['Pull to your forehead', 'Reach back out'], legext: ['Straighten your legs', 'Lower slowly'], shrug: ['Shrug straight up', 'Lower fully'], front: ['Raise to shoulder height', 'Lower slowly'],
  pullup: ['Pull elbows to ribs', 'Lower to straight arms'], bbrow: ['Pull to lower ribs', 'Lower with a flat back'], thrust: ['Drive hips up', 'Lower with control'],
  squat: ['Sit down and back. Breathe in.', 'Stand up. Breathe out.'], legpress: ['Push the platform away. Breathe out.', 'Bring it back slowly. Breathe in.'],
  lunge: ['Lower your back knee. Breathe in.', 'Push up through the front foot. Breathe out.'], hinge: ['Push your hips back. Breathe in.', 'Drive your hips forward and stand. Breathe out.'],
  bridge: ['Lift your hips. Breathe out.', 'Lower slowly. Breathe in.'], hpush: ['Lower the weight to your chest. Breathe in.', 'Press it up. Breathe out.'],
  incline: ['Lower to your upper chest. Breathe in.', 'Press up. Breathe out.'], pushup: ['Lower your chest. Breathe in.', 'Push the floor away. Breathe out.'],
  vpush: ['Press overhead. Breathe out.', 'Lower to your collarbone. Breathe in.'], vpull: ['Pull your elbows down. Breathe out.', 'Let the bar rise slowly. Breathe in.'],
  hpull: ['Pull your elbows back. Breathe out.', 'Reach forward slowly. Breathe in.'], raise: ['Lift out to the side. Breathe out.', 'Lower slowly. Breathe in.'],
  curl: ['Curl the weight up. Breathe out.', 'Lower slowly. Breathe in.'], pushdown: ['Push your hands down. Breathe out.', 'Let them rise slowly. Breathe in.'],
  ext: ['Straighten your arms overhead. Breathe out.', 'Lower behind your head. Breathe in.'], legcurl: ['Pull your heels back. Breathe out.', 'Return slowly. Breathe in.'],
  calf: ['Rise onto your toes. Breathe out.', 'Lower your heels. Breathe in.'], deadbug: ['Reach one arm and leg away. Breathe out.', 'Bring them back. Breathe in.'],
  pallof: ['Press straight out. Breathe out.', 'Bring your hands back in. Breathe in.'], plank: ['Hold still and breathe slowly.', 'Hold still and breathe slowly.']
};
// Variations whose movement differs from the exercise they borrow from.
const variant = (name, base, start, finish) => { PATTERNS[name] = { ...PATTERNS[base], start, finish }; CUES[name] = CUES[base]; };
variant('floorpress', 'hpush', '14,84 26,88 26,72 26,56 58,88 70,70 76,90', '14,84 26,88 38,90 32,74 58,88 70,70 76,90');
variant('hangsquat', 'squat', '50,15 50,27 50,40 50,53 50,52 52,72 50,92', '58,33 52,43 54,56 56,69 36,68 60,70 50,92');
variant('chestgm', 'hinge', '50,15 50,27 56,39 52,31 50,53 51,72 50,92', '76,39 66,45 64,57 70,49 38,55 50,73 50,92');
variant('pullthrough', 'hinge', '50,15 50,27 49,41 48,55 50,53 51,72 50,92', '76,39 66,45 56,58 45,68 38,55 50,73 50,92');
variant('kneelpull', 'vpull', '48,34 50,46 52,30 54,14 50,72 54,91 34,91', '48,34 50,46 60,58 56,42 50,72 54,91 34,91');
export function patternFor(ex, pattern) {
  const n = ex.name;
  if (/floor press/i.test(n)) return 'floorpress';
  if (/sumo squat|^dumbbell squat$/i.test(n)) return 'hangsquat';
  if (/pull.?through/i.test(n)) return 'pullthrough';
  if (/good morning/i.test(n) && !ex.gear.includes('barbell')) return 'chestgm';
  if (/kneeling pulldown/i.test(n)) return 'kneelpull';
  return pattern;
}
// Equipment drawn per exercise.
// Fixed point each cable or band pulls from.
const points = s => s.split(' ').map(v => v.split(',').map(Number));
// view is [turn, tilt] in degrees. 0,0 is the original drawing.
function project([x, y, z], [turn, tilt]) {
  const a = turn * Math.PI / 180, t = tilt * Math.PI / 180, X = x - 50, Y = y - 50;
  const x1 = X * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - X * Math.sin(a);
  return [+x1.toFixed(1), +(Y * Math.cos(t) + z1 * Math.sin(t)).toFixed(1), z1 * Math.cos(t) - Y * Math.sin(t)];
}
const BACK_LEG = ['40,72 30,92', '44,88 24,92'];
const PRESS = ['floorpress', 'kneelpull', 'sideplank', 'chestpress', 'facepull', 'pushup', 'hpush', 'incline', 'vpush', 'vpull', 'hpull', 'pallof', 'pullup', 'bbrow', 'thrust'];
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
  const oneSide = key === 'deadbug' || /single|one.?arm/i.test(name);
  const side = s => {
    const q = oneSide && s < 0 ? from : p;
    const at = (i, w) => key === 'fly' && (i === 2 || i === 3) ? [q[i][0], q[i][1], s * (w + k * (i === 2 ? 14 : 30))] : key === 'sideplank' && s < 0 && (i === 2 || i === 3) ? [q[1][0], q[1][1] - (i === 2 ? 15 : 30), 0] : key === 'raise' ? [50 + s * (q[i][0] - 50 + w), q[i][1], 0] : [q[i][0], q[i][1], s * w];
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
    onBack: (has('barbell') || smith) && ((key === 'squat' && !/front/i.test(ex.name)) || key === 'lunge' || /good morning/i.test(ex.name) || (key === 'calf' && smith)) };
}
const seatDrop = (key, ex) => setupFor(key, ex).seated ? 92 - (points(PATTERNS[key].start)[4][1] + 20) : 0;
export function diagram(key, at, id, view = [0, 0], ex = { gear: [], name: '' }) {
  const g = PATTERNS[key], k = at === 'start' ? 0 : at === 'finish' ? 1 : at;
  const { head, sides, from } = body(key, k, ex.name), [near, far] = sides, parts = [];
  const { has, smith, machine, seated, onBack } = setupFor(key, ex), oneArm = id === 'db-row';
  if (key === 'lunge') {
    const leg = i => [0, 1].map(n => lerp(points(BACK_LEG[0])[i][n], points(BACK_LEG[1])[i][n], k));
    far.knee = [...leg(0), -7]; far.foot = [...leg(1), -7];
  }
  if (seated) {
    const dy = seatDrop(key, ex);
    head[1] += dy;
    for (const s of sides) {
      for (const n of ['shoulder', 'elbow', 'hand', 'hip']) s[n] = [s[n][0], s[n][1] + dy, s[n][2]];
      const [x, y, z] = s.hip, front = key === 'raise';
      s.knee = front ? [x, y + 2, 16] : [x + 18, y, z];
      s.foot = front ? [x, y + 20, 16] : [x + 20, y + 20, z];
    }
  }
  if (onBack) for (const s of sides) {
    const [x, y] = s.shoulder;
    s.elbow = [x - 5, y + 11, s.elbow[2]]; s.hand = [x + 2, y + 1, s.hand[2]];
  }
  if (oneArm) { far.elbow = [69, 57, -11]; far.hand = [73, 72, -11]; far.knee = [56, 74, -8]; far.foot = [36, 74, -8]; }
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
  if (/hack/i.test(ex.name)) { pad([sx - 8, sy, 0], [hx - 8, hy, 0], 7); line([14, 95, 0], [46, 18, 0], 'line', 3, -40); }
  if (key === 'incline' || ((key === 'hpush' || key === 'fly') && has('bench'))) {
    const a = [from[1][0] - 10, from[1][1] + (key === 'incline' ? -4 : 7), 0], b = [from[4][0] + 3, from[4][1] + 7, 0];
    pad(a, b, 9); post(a[0], a[1]); post(b[0], b[1]);
  }
  if (seated || id === 'sit-stand' || ['vpull', 'hpull', 'legcurl', 'legext', 'legpress', 'chestpress'].includes(key)) {
    const [x, y] = id === 'sit-stand' ? [34, 72] : [hx, hy + 7];
    pad([x - 9, y, 0], [x + 9, y, 0]); post(x, y);
    if ((seated && machine) || ['chestpress', 'legext', 'legcurl', 'legpress'].includes(key)) pad([sx - 7, sy, 0], [hx - 7, hy + 5, 0], 6);
  }
  if (key === 'thrust') { const y = from[1][1] + 9; for (const z of [-12, 12]) pad([8, y, z], [27, y, z], 9); pad([17, y, -12], [17, y, 12], 9); post(17, y); }
  if (key === 'hpull' && /chest/i.test(ex.name)) { pad([sx + 9, sy + 5, 0], [hx + 10, hy - 6, 0]); post(hx + 10, hy - 6); }
  if (oneArm) { pad([28, 79, -10], [84, 79, -10], 7); post(34, 79, -10); post(78, 79, -10); }
  if (key === 'vpull') { const [x, y] = near.knee; pad([x - 4, y - 9, -14], [x - 4, y - 9, 14]); post(78, -10); line([78, -10, 0], [56, -10, 0], 'line', 3, -40); }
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
  if (key === 'pullup') {
    const [x, y] = near.hand;
    line([x, y, -28], [x, y, 28], 'text', 3); for (const z of [-28, 28]) post(x, y, z);
    if (machine) { const [kx, ky] = near.knee; pad([kx - 9, ky + 5, 0], [kx + 7, ky + 5, 0]); post(kx, ky + 5); }
  }
  const pivot = machine && !smith && { chestpress: [28, 20], vpush: [26, hy - 22], hpull: [96, 88], incline: [16, 34], curl: [74, 66], vpull: [56, -10] }[key];
  if (pivot) { line([...pivot, 0], near.hand, 'muted', 2.5, -5); if (key !== 'vpull') post(pivot[0], pivot[1]); }
  if (machine && key === 'thrust') { pad([near.hand[0], near.hand[1], -14], [near.hand[0], near.hand[1], 14], 8); line([near.hand[0], near.hand[1], -14], [near.hand[0], near.hand[1], 14], 'text', 5, 8); line([near.hand[0], near.hand[1], 0], [near.hand[0] + 24, 92, 0], 'muted', 2.5, -5); }
  if (machine && key === 'raise') { for (const s of sides) dot(s.elbow, 6, 'line', 3); post(hx, hy, -12); }
  for (const s of sides) {
    for (const [n, a, b, w] of [['q', s.hip, s.knee, 11.5], ['c', s.knee, s.foot, 8.5], ['u', s.shoulder, s.elbow, 8], ['f', s.elbow, s.hand, 6.5]]) line(a, b, g.hot.includes(n) ? 'accent' : 'muted', w);
    dot(s.hand, 3, 'muted');
    if (['hangsquat', 'chestgm', 'pullthrough', 'squat', 'lunge', 'hinge', 'raise', 'curl', 'pushdown', 'ext', 'vpush', 'pallof', 'calf', 'bbrow', 'thrust', 'facepull', 'shrug', 'front'].includes(key)) {
      const [x, y, z] = s.foot;
      line(s.foot, key === 'raise' ? [x, y, z + 7] : [x + 7, key === 'calf' ? 93 : y, z], 'muted', 5);
    }
  }
  const torso = g.hot.includes('t') ? 'accent' : 'muted';
  const chest = [near.shoulder, far.shoulder, far.hip, near.hip].map(c => project(c, view));
  parts.push([chest.reduce((sum, c) => sum + c[2], 0) / 4, `<path d="M${chest.map(c => `${c[0]},${c[1]}`).join('L')}Z" fill="var(--${torso})" stroke="var(--${torso})" stroke-width="9" stroke-linejoin="round"/>`]);
  line([sx, sy, 0], head, 'muted', 5);
  dot(head, 7, 'muted');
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
    const fixed = { curl: [80, 93], vpush: [22, 93], pushdown: [70, 0], ext: [14, 88], vpull: [56, -10], hpull: [96, 48], facepull: [96, 22], hpush: [8, 86], incline: [8, 90], front: [18, 93], hinge: [8, 90], pullthrough: [10, 80], kneelpull: [56, -10], floorpress: [8, 86], chestpress: [10, 40] }[key];
    sides.forEach((s, i) => {
      if (i && !['raise', 'pallof'].includes(key)) return;
      let a = fixed && [...fixed, 0];
      if (key === 'raise') a = band ? s.foot : [50 - (i ? -24 : 24), 93, 0];
      else if (key === 'pallof') a = [near.hand[0], near.hand[1], -36];
      else if (key === 'pullup') a = near.hand;
      else if (band && !['pushdown', 'pullthrough', 'kneelpull', 'floorpress', 'ext', 'vpull', 'hpull', 'facepull', 'hpush', 'incline'].includes(key)) a = s.foot;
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
  const z = key === 'raise' ? 0 : 14;
  const [a, b] = (back ? [to[i], from[i]] : [from[i], to[i]]).map(p => project([p[0], p[1] + drop, z], view));
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const wing = d => [b[0] - 7 * Math.cos(angle + d), b[1] - 7 * Math.sin(angle + d)];
  return `<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="var(--text)" stroke-width="1.2" stroke-dasharray="3 4"/><path d="M${wing(.5)}L${b[0]},${b[1]}L${wing(-.5)}" stroke="var(--text)" stroke-width="1.8"/>`;
}
const MOVE = 1800, HOLD = 700, LOOP = 2 * (MOVE + HOLD);
if (typeof document !== 'undefined') {
  let dialog, key, id, frame = 0, clock = 0, last = null, playing = false, view = [30, 10], rate = 1, drag = null, kit;
  const VIEWS = { Side: [0, 0], Angle: [40, 15], Front: [90, 0], Top: [0, 85] };
  const turnTo = (turn, tilt) => { view = [turn % 360, Math.max(-10, Math.min(85, tilt))]; draw(); };
  const find = s => dialog.querySelector(s);
  const draw = () => {
    const time = clock % LOOP, back = time >= MOVE + HOLD;
    const step = Math.min(1, (back ? time - MOVE - HOLD : time) / MOVE);
    const ease = (1 - Math.cos(Math.PI * step)) / 2;
    find('.guide-figure').innerHTML = diagram(key, back ? 1 - ease : ease, id, view, kit).replace('</svg>', arrow(key, back, view, seatDrop(key, kit)) + '</svg>');
    const cue = key === 'plank' ? CUES[key][0] : `${back ? 2 : 1} of 2: ${CUES[key][back ? 1 : 0]}`;
    if (find('.guide-cue').textContent !== cue) find('.guide-cue').textContent = cue;
  };
  const tick = now => {
    if (!playing) return;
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
  document.addEventListener('click', async event => {
    if (event.target.closest('[data-play]')) return play(!playing);
    const preset = event.target.closest('[data-angle]');
    if (preset) return turnTo(...VIEWS[preset.dataset.angle]);
    const slow = event.target.closest('[data-slow]');
    if (slow) { rate = rate === 1 ? .4 : 1; return slow.setAttribute('aria-pressed', rate !== 1); }
    const opener = event.target.closest('[data-guide]');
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
    const look = ex.look || ex.id;
    const [pattern, setup] = ex.look ? [(GUIDES[look] || GUIDES[ex.base])[0], ex.setup] : GUIDES[ex.id] || [GUIDES[ex.base][0], ex.setup], g = PATTERNS[patternFor(ex, pattern)];
    kit = ex;
    [key, id, clock, view, rate] = [patternFor(ex, pattern), look, 0, { fly: [65, 35], sideplank: [0, 0] }[pattern] || [30, 10], 1];
    if (!dialog) {
      dialog = document.body.appendChild(document.createElement('dialog'));
      dialog.className = 'guide-dialog';
      dialog.setAttribute('aria-labelledby', 'guideTitle');
      dialog.addEventListener('close', () => play(false));
    }
    const list = items => items.map(i => `<li>${i}</li>`).join('');
    dialog.innerHTML = `<form method="dialog"><h2 id="guideTitle">${ex.name}</h2><button class="button button-secondary">Close</button></form>
      <p aria-label="${ex.rating} out of 5 stars">${'★'.repeat(ex.rating)}${'☆'.repeat(5 - ex.rating)}</p>
      <p class="guide-cue"></p><div class="guide-figure" tabindex="0" aria-label="Figure. Drag or use arrow keys to rotate."></div>
      <p class="muted">Drag the figure to rotate it.</p>
      <div class="guide-views">${Object.keys(VIEWS).map(v => `<button type="button" class="button button-secondary" data-angle="${v}">${v}</button>`).join('')}<button type="button" class="button button-secondary" data-slow aria-pressed="false">Slow</button></div>
      <p class="muted guide-key">Colored body parts are working. The arrow shows which way to move.</p>
      <button type="button" class="button button-primary guide-play" data-play></button>
      <h3>Get into position</h3><p>${setup}</p><h3>Do not</h3><ul>${list(g.avoid)}</ul>
      <h3>More tips</h3><ul>${list(g.steps)}</ul>
      <h3>Muscles</h3><p>Main: ${ex.muscle}. Also: ${g.second}.</p><p class="muted">Stop if you feel pain. This is general guidance, not medical advice.</p>`;
    const figure = find('.guide-figure');
    figure.onpointerdown = e => { drag = [e.clientX, e.clientY]; figure.setPointerCapture(e.pointerId); };
    figure.onpointerup = figure.onpointercancel = () => { drag = null; };
    figure.onpointermove = e => { if (!drag) return; turnTo(view[0] + (e.clientX - drag[0]) * .8, view[1] + (e.clientY - drag[1]) * .5); drag = [e.clientX, e.clientY]; };
    figure.onkeydown = e => { const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (d) { e.preventDefault(); turnTo(view[0] + d[0], view[1] + d[1]); } };
    draw();
    dialog.showModal();
    play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  });
}
