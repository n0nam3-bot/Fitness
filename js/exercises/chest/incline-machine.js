export default {
  id: 'incline-machine',
  name: 'Incline machine press',
  muscle: 'Upper chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'gym',
  gear: [
    'machines'
  ],
  avoid: [
    'shoulder',
    'wrist'
  ],
  rating: 4,
  difficulty: 0,
  base: 'incline-db',
  extra: true,
  demo: {
    movement: 'incline',
    setup: 'Set the seat so handles meet your upper chest.'
  }
};
