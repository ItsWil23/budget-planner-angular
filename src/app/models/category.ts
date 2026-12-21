export type FamilyType = 'income' | 'expense' | 'saving';

export interface Family {
  id: string;
  name: string;
  type: FamilyType;
  color: string;
}

export interface Subcategory {
  id: string;
  name: string;
  familyId: string; // FK vers Family.id
  icon: string;
}
