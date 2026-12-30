export default {
  id: 'incline-db-slow-lowering',
  name: 'Incline dumbbell press, slow lowering',
  muscle: 'Upper chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'dumbbells',
  gear: ['dumbbells','bench'],
  avoid: [
    'shoulder',
    'wrist'
  ],
  rating: 4,
  difficulty: 1,
  base: 'incline-db',
  look: 'incline-db',
  extra: true,
  demo: {
    movement: 'incline',
    setup: 'Set up as for the incline dumbbell press. Lower for 3 seconds.'
  }
};
