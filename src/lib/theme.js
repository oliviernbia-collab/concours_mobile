/** Système de design aligné sur l'application web (design.jpg). */
export const colors = {
  bg: '#F4F6FB',
  surface: '#FFFFFF',
  surface2: '#F8FAFC',
  border: '#E6EAF2',
  text: '#111827',
  text2: '#374151',
  muted: '#6B7280',
  muted2: '#9CA3AF',
  primary: '#2563EB',
  primary50: '#EEF3FF',
  purple: '#6D3FE0',
  teal: '#0F9D8A',
  navy: '#0F2B4C',
  blue: '#2563EB',
  orange: '#F77F00',
  green: '#009E60',
  success: '#059669', successBg: '#E7F8F1',
  warning: '#D97706', warningBg: '#FFF5E6',
  danger: '#DC2626', dangerBg: '#FDECEC',
  info: '#2563EB', infoBg: '#EAF1FF',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  head: 'PlusJakartaSans_700Bold',
  headBlack: 'PlusJakartaSans_800ExtraBold',
};

export const radius = { sm: 8, md: 12, lg: 16 };

export const STATUS = {
  pending: ['En attente', 'warning'], verified: ['Vérifié', 'success'], rejected: ['Rejeté', 'danger'],
  provisional: ['Provisoire', 'warning'], validated: ['Validé', 'success'], final: ['Définitif', 'success'],
  submitted: ['Soumise', 'info'], in_review: ['En examen', 'info'], accepted: ['Acceptée', 'success'],
  in_progress: ['En cours', 'info'], open: ['Ouverte', 'success'], upcoming: ['À venir', 'info'], closed: ['Fermée', 'muted'],
  participation: ['Participation', 'info'], finaliste: ['Finaliste', 'warning'], laureat: ['Lauréat', 'success'],
  planned: ['Planifiée', 'info'], done: ['Clôturée', 'success'], ongoing: ['En cours', 'warning'],
};

/** Icônes Font Awesome 6 par matière (mêmes noms que sur le web). */
export const SUBJECT_ICONS = {
  'feather-pointed': 'feather-pointed',
  language: 'language',
  'square-root-variable': 'square-root-variable',
  flask: 'flask',
};
