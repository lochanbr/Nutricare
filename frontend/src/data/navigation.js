export const TOOLS_GROUPS = [
  {
    id: 'understand',
    stage: '01',
    title: 'Understand',
    summary: 'Decode your daily baseline and packaged food labels.',
    items: [
      {
        id: 'energy-ring',
        name: 'Energy Ring',
        description: 'Personal calorie & rhythm calibration',
        status: 'Live',
        route: '/journey',
      },
      {
        id: 'label-lens',
        name: 'Label Lens',
        description: 'Clear ingredient & nutrition label reading',
        status: 'Live',
        route: '/label-lens',
      },
    ],
  },
  {
    id: 'improve',
    stage: '02',
    title: 'Improve',
    summary: 'Balance Indian meals with everyday local swaps.',
    items: [
      {
        id: 'macro-plate',
        name: 'Smart Diet Planner',
        description: 'Personalized daily & weekly Indian meal planner',
        status: 'Live',
        route: '/diet-planner',
      },
      {
        id: 'smart-swaps',
        name: 'Local Food Swaps',
        description: 'Practical upgrades using home staples',
        status: 'Phase 4',
      },
    ],
  },
  {
    id: 'train',
    stage: '03',
    title: 'Train',
    summary: 'Build sustainable strength and read recovery signals.',
    items: [
      {
        id: 'body-signals',
        name: 'Body Signals',
        description: 'Interactive nutrition & body explorer',
        status: 'Live',
        route: '/body-signals',
      },
      {
        id: 'fitness-pulse',
        name: 'Exercise Planner & Gym Trainer',
        description: 'Guided routines adapted to your global profile & energy',
        status: 'Live',
        route: '/fitness',
      },
    ],
  },
  {
    id: 'track',
    stage: '04',
    title: 'Track',
    summary: 'See steady patterns without obsessive numbers.',
    items: [
      {
        id: 'progress-view',
        name: 'Progress Dashboard',
        description: 'Weekly consistency & milestone trends',
        status: 'Live',
        route: '/dashboard',
      },
    ],
  },
]
