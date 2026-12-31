/**
 * Charte Namke — d'après les maquettes de la refonte (site et app).
 * Fond crème, cartes sable ou pastel sans bordure, rouge pour l'action, vert foncé pour la structure, jaune en accent.
 */
export const Colors = {
  // Couleurs de marque
  mustard: '#FFC918',
  terracotta: '#D53B12',
  olive: '#3C7A58',
  darkGreen: '#064625',
  cream: '#F5EFD9',
  namkeWhite: '#FDFBF5',
  namkeBlack: '#0B1F14',
  /** Alias de `cream` — fond des champs/puces/cards secondaires. */
  surface: '#F5EFD9',

  // Cartes pastel
  sun: '#FCE6A1',
  leaf: '#CFE6C0',
  blush: '#F8D9CF',
  /** Boutons et pastilles posés sur le vert foncé. */
  onGreen: '#1D5939',

  white: '#ffffff',
  black: '#000000',

  primary: '#D53B12',
  primaryLight: '#F8BFAF',
  primaryLighter: '#F8D9CF',
  primaryDark: '#A82A0A',
  secondary: '#064625',
  background: '#FDFBF5',
  backgroundLight: '#FDFBF5',
  text: '#0B1F14',
  textLight: '#56635A',
  textDark: '#0B1F14',
  border: 'rgba(11,31,20,0.1)',
  error: '#A82A0A',
  success: '#3C7A58',
  warning: '#FFC918',

  gray: {
    50: '#F5EFD9',
    100: 'rgba(5,16,4,0.06)',
    200: 'rgba(5,16,4,0.1)',
    300: 'rgba(5,16,4,0.16)',
    400: 'rgba(5,16,4,0.34)',
    500: 'rgba(5,16,4,0.5)',
    600: 'rgba(5,16,4,0.62)',
    700: 'rgba(5,16,4,0.76)',
    800: 'rgba(5,16,4,0.88)',
    900: '#0B1F14',
  },

  category: {
    darkGreenWhite: {bg: '#F5EFD9', icon: '#064625'},
    orange: {bg: '#F5EFD9', icon: '#064625'},
    red: {bg: '#F5EFD9', icon: '#064625'},
    yellow: {bg: '#F5EFD9', icon: '#064625'},
    green: {bg: '#F5EFD9', icon: '#064625'},
    purple: {bg: '#F5EFD9', icon: '#064625'},
    blue: {bg: '#F5EFD9', icon: '#064625'},
    pink: {bg: '#F5EFD9', icon: '#064625'},
  },
};

/** Rayons — cartes 28, champs et boutons 16. */
export const Radius = {
  sm: 12,
  md: 16,
  lg: 28,
  /** Boutons, champs et puces : coins doux, plus de pilule. */
  pill: 16,
};

/** Espacements. */
export const Spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 22,
  8: 30,
};

/** Ombres — teintées encre (namkeBlack), jamais du noir pur. */
// Design plat : pas d'ombre sur les cartes ; les jetons restent pour ne pas toucher chaque écran
export const Shadows = {
  sm: {},
  md: {},
  lg: {},
};
