// Warm-up, mobility and cardio sessions with how-to text. Saved in settings.beyondLog.
const S = (name, seconds, area, how, avoid = [], move) => ({ name, seconds, area, how, avoid, move: move || MOVES[name] || 'march' });
const MOVES = { 'Seated marching': 'seatedmarch', 'Arm circles, both directions': 'armcircle', 'Shoulder blade squeezes': 'squeeze', 'Wall push-ups': 'wallpush', 'Hip circles': 'hipcircle', 'Bodyweight good mornings': 'hinge', 'Shallow squats': 'shallow', 'Neck turns, slow and small': 'neckturn', 'Doorway chest stretch': 'doorway', 'Cat and cow on hands and knees': 'catcow', 'Kneeling hip flexor stretch, switch halfway': 'hipflexor', 'Seated hamstring stretch, switch halfway': 'hamstretch', 'Calf stretch at a wall, switch halfway': 'calfstretch', 'Slow breathing': 'breathe' };
export const SESSIONS = {
  'Warm-up': [
    S('March in place', 60, 'all', 'Stand tall. Lift your knees in turn and swing your arms.', ['ankle']),
    S('Seated marching', 60, 'all', 'Sit tall. Lift your knees in turn and swing your arms.'),
    S('Arm circles, both directions', 45, 'upper', 'Arms out to the sides. Draw small circles, then bigger ones.', ['shoulder']),
    S('Shoulder blade squeezes', 45, 'upper', 'Arms relaxed. Draw your shoulder blades together, hold 2 seconds, release.'),
    S('Wall push-ups', 45, 'upper', 'Hands on a wall at chest height. Bend your elbows to bring your chest in, then push away.', ['shoulder', 'wrist']),
    S('Hip circles', 45, 'lower', 'Hands on hips, feet apart. Circle your hips slowly each way.', ['hip']),
    S('Bodyweight good mornings', 45, 'lower', 'Soft knees. Push your hips back with a flat back, then stand.', ['lower_back']),
    S('Shallow squats', 60, 'lower', 'Sit back a short way, heels down, then stand.', ['knee', 'hip', 'ankle'])],
  Mobility: [
    S('Neck turns, slow and small', 40, 'upper', 'Look a little left, return, then right.', ['neck']),
    S('Doorway chest stretch', 60, 'upper', 'Forearm on a door frame. Step through gently until your chest stretches.', ['shoulder']),
    S('Cat and cow on hands and knees', 60, 'all', 'Round your back up as you breathe out, let it dip as you breathe in.', ['wrist', 'knee']),
    S('Kneeling hip flexor stretch, switch halfway', 80, 'lower', 'One knee down. Tuck your hips under and shift forward.', ['knee', 'hip']),
    S('Seated hamstring stretch, switch halfway', 80, 'lower', 'Sit on a chair edge, one heel out. Lean forward from the hips.', ['lower_back']),
    S('Calf stretch at a wall, switch halfway', 60, 'lower', 'Hands on a wall, back heel down. Bend the front knee.', ['ankle']),
    S('Slow breathing', 60, 'all', 'In through your nose for 4, out for 6.')],
  Cardio: [
    S('Easy walk or bike', 180, 'all', 'Start gently.'),
    S('Steady pace', 600, 'all', 'You can still talk in short sentences.'),
    S('Easy cool-down', 180, 'all', 'Slow right down until your breathing settles.')]
};
export const stepsFor = (name, issues = []) => name === 'Cardio' && issues.includes('cardio') ? [] : SESSIONS[name].filter(s => !s.avoid.some(a => issues.includes(a)));

// Steps matched to a training day: its body areas, your injury filter and your goal.
export function prepFor(day, profile) {
  const text = (day.exercises || []).map(e => `${e.muscle} ${e.focus}`).join(' ').toLowerCase();
  const lower = /quad|ham|glute|calf|calves|leg|lower/.test(text), upper = /chest|back|shoulder|delt|bicep|tricep|push|pull|upper/.test(text);
  const fits = s => s.area === 'all' || (s.area === 'upper' && upper) || (s.area === 'lower' && lower);
  const issues = profile.issues || [];
  let warm = stepsFor('Warm-up', issues).filter(fits);
  if (warm.some(s => s.name === 'March in place')) warm = warm.filter(s => s.name !== 'Seated marching');
  const first = day.exercises?.[0]?.name;
  if (first) warm.push(S(`Practice sets: ${first}`, profile.goal === 'strength' ? 240 : 120, 'all', profile.goal === 'strength' ? 'Three light sets, adding weight each time. Stop well short of effort.' : 'One or two light, easy sets.', [], 'practice'));
  const cool = stepsFor('Mobility', issues).filter(fits);
  return { warm, cool, cardio: stepsFor('Cardio', issues) };
}

