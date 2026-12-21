import { Family, Category } from '../models/category';

export const MOCK_FAMILIES: Family[] = [
  { id: 'fam-1', name: 'Revenus', type: 'income', color: '#4CAF50' },
  { id: 'fam-2', name: 'Charges fixes', type: 'expense', color: '#F44336' },
  { id: 'fam-3', name: 'Charges variables', type: 'expense', color: '#FF9800' },
  { id: 'fam-4', name: 'Epargne', type: 'saving', color: '#2196F3' },
];

export const MOCK_CATEGORIES: Category[] = [
  // Revenus (1 catégorie)
  { id: 'cat-1', name: 'Salaire', familyId: 'fam-1', icon: 'salary' },

  // Charges fixes (3 catégories)
  { id: 'cat-2', name: 'Loyer', familyId: 'fam-2', icon: 'home' },
  { id: 'cat-3', name: 'Internet', familyId: 'fam-2', icon: 'wifi' },
  { id: 'cat-4', name: 'Électricité', familyId: 'fam-2', icon: 'zap' },

  // Charges variables (2 catégories)
  { id: 'cat-5', name: 'Courses', familyId: 'fam-3', icon: 'shopping-cart' },
  { id: 'cat-6', name: 'Carburant', familyId: 'fam-3', icon: 'fuel' },

  // Epargne (0 catégorie - pour tester le cas vide)
];
