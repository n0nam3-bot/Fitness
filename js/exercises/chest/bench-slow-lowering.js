export default {
  id: 'bench-slow-lowering',
  name: 'Barbell bench press, slow lowering',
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
    setup: 'Set up as for the barbell bench press. Lower for 3 seconds.'
  }
};
