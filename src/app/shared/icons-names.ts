// Seul fichier de l'application qui connaît Bootstrap Icons.
// Pour changer de bibliothèque d'icônes, on ne modifie que ce fichier.
export const ICONS = {
  add: 'bi-plus-lg',
  edit: 'bi-pencil',
  delete: 'bi-trash3',
  back: 'bi-chevron-left',
  alert: 'bi-exclamation-triangle',
} as const;

export type IconName = keyof typeof ICONS;
