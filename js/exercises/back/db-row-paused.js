export default {
  id: 'db-row-paused',
  name: 'Single-arm dumbbell row, paused',
  muscle: 'Back',
  focus: 'pull',
  pattern: 'pull',
  equipment: 'dumbbells',
  gear: [
    'dumbbells'
  ],
  avoid: [
    'shoulder',
    'lower_back'
  ],
  rating: 4,
  difficulty: 1,
  base: 'db-row',
  look: 'db-row',
  extra: true,
  demo: {
    movement: 'onearmrow',
    setup: 'Set up as for the single-arm dumbbell row. Pause for 2 seconds at the hardest point.'
  }
};
