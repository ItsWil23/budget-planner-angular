export type NavIcon = 'dashboard' | 'transactions' | 'categories' | 'budget' | 'settings';

export interface NavItem {
  labelKey: string;
  /** Libellé plus court pour la barre du bas ; à défaut, `labelKey` est utilisé. */
  shortLabelKey?: string;
  /** Libellé de la barre du bas sous 360px, quand le libellé complet n’y tient pas. */
  compactLabelKey?: string;
  path: string;
  icon: NavIcon;
}
