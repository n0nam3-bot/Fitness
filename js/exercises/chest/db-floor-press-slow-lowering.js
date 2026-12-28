export default {
  id: 'db-floor-press-slow-lowering',
  name: 'Dumbbell floor press, slow lowering',
  muscle: 'Chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'dumbbells',
  gear: [
    'dumbbells'
  ],
  avoid: [
    'shoulder',
    'wrist'
  ],
  rating: 2,
  difficulty: 0,
  base: 'db-floor-press',
  look: 'db-floor-press',
  extra: true,
  demo: {
    movement: 'hpush',
    setup: 'Set up as for the dumbbell floor press. Lower for 3 seconds.'
  }
};
