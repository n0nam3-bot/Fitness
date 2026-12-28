export default {
  id: 'machine-press-slow-lowering',
  name: 'Machine chest press, slow lowering',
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
    setup: 'Set up as for the machine chest press. Lower for 3 seconds.'
  }
};
