export default {
  id: 'bench-paused',
  name: 'Barbell bench press, paused',
  muscle: 'Chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'gym',
  gear: ['barbell','bench','rack'],
  avoid: [
    'shoulder',
    'wrist'
  ],
  rating: 4,
  difficulty: 1,
  base: 'bench',
  look: 'bench',
  extra: true,
  demo: {
    movement: 'hpush',
    setup: 'Set up as for the barbell bench press. Pause for 2 seconds at the hardest point.'
  }
};
