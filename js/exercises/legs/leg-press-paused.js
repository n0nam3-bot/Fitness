export default {
  id: 'leg-press-paused',
  name: 'Leg press, paused',
  muscle: 'Quads',
  focus: 'legs',
  pattern: 'squat',
  equipment: 'gym',
  gear: [
    'machines'
  ],
  avoid: [
    'knee',
    'lower_back'
  ],
  rating: 3,
  difficulty: 0,
  base: 'leg-press',
  look: 'leg-press',
  extra: true,
  demo: {
    movement: 'legpress',
    setup: 'Set up as for the leg press. Pause for 2 seconds at the hardest point.'
  }
};
