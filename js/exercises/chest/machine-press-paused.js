export default {
  id: 'machine-press-paused',
  name: 'Machine chest press, paused',
  muscle: 'Chest',
  focus: 'push',
  pattern: 'press',
  equipment: 'gym',
  gear: [
    'machines'
  ],
  avoid: [
    'shoulder'
  ],
  rating: 3,
  difficulty: 0,
  base: 'machine-press',
  look: 'machine-press',
  extra: true,
  demo: {
    movement: 'chestpress',
    setup: 'Set up as for the machine chest press. Pause for 2 seconds at the hardest point.'
  }
};
