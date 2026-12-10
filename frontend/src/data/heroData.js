/**
 * Coordinates correspond to exact food zones inside src/assets/hero-thali.jpg
 * rendered inside an aspect-square circular frame.
 */
export const PLATE_ANNOTATIONS = [
  {
    id: 'protein',
    dotX: 48,
    dotY: 11,
    elbowX: 25,
    elbowY: 2,
    align: 'left',
    desktopPositionClass: 'lg:-left-20 lg:-top-3',
    tabletPositionClass: 'md:-left-10 md:-top-2',
    accentColor: '#1F5C3F',
  },
  {
    id: 'fibre',
    dotX: 30,
    dotY: 47,
    elbowX: 2,
    elbowY: 42,
    align: 'left',
    desktopPositionClass: 'lg:-left-24 lg:top-[40%]',
    tabletPositionClass: 'md:-left-12 md:top-[40%]',
    accentColor: '#1F5C3F',
  },
  {
    id: 'iron',
    dotX: 24,
    dotY: 75,
    elbowX: 4,
    elbowY: 82,
    align: 'left',
    desktopPositionClass: 'lg:-left-20 lg:bottom-[10%]',
    tabletPositionClass: 'md:-left-10 md:bottom-[10%]',
    accentColor: '#1F5C3F',
  },
  {
    id: 'explore',
    dotX: 82,
    dotY: 45,
    elbowX: 98,
    elbowY: 38,
    align: 'right',
    desktopPositionClass: 'lg:-right-24 lg:top-[35%]',
    tabletPositionClass: 'md:-right-12 md:top-[35%]',
    accentColor: '#1F5C3F',
  },
]
