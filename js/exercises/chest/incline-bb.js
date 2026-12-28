export default {
  id: 'incline-bb',
  name: 'Incline barbell press',
  muscle: 'Upper chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'gym',
  gear: [
    'barbell',
    'bench',
    'rack'
  ],
  avoid: [
    'shoulder',
    'wrist'
  ],
  rating: 4,
  difficulty: 1,
  base: 'incline-db',
  extra: true,
  demo: {
    movement: 'incline',
    setup: 'Bench at about 30 degrees, bar over your upper chest.'
  }
};
