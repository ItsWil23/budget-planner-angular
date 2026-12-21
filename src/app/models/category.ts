export type FamilyType = 'income' | 'expense' | 'saving';

export interface Family {
  id: string;
  name: string;
  type: FamilyType;
  color: string;
}

export type CategoryRegularity = 'fixed' | 'everyday' | 'occasional';

export interface Category {
  id: string;
  name: string;
  familyId: string; // FK vers Family.id
  icon: string;
  /** N'a d'effet que dans une famille de dépense ; lire via `getCategoryRegularity`. */
  regularity?: CategoryRegularity;
}

/** Régularité effective d'une catégorie : l'absence de valeur vaut `everyday`. */
export function getCategoryRegularity(category: Category): CategoryRegularity {
  return category.regularity ?? 'everyday';
}
