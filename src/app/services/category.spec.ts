import { describe, it, expect } from 'vitest';
import type { Family, Category } from '../models/category';
import { CategoryService } from './category';

describe('CategoryService', () => {
  let service: CategoryService;

  beforeEach(() => {
    service = new CategoryService();
  });

  describe('Initial state', () => {
    it('should expose families signal with initial mock data', () => {
      const families = service.families();
      expect(families).toBeDefined();
      expect(families.length).toBe(4); // Revenus, Charges fixes, Charges variables, Epargne
      expect(families[0].id).toBe('fam-1');
      expect(families[0].name).toBe('Revenus');
    });

    it('should expose categories signal with initial mock data', () => {
      const categories = service.categories();
      expect(categories).toBeDefined();
      expect(categories.length).toBe(6); // 1 salaire + 3 charges fixes + 2 charges variables
      expect(categories[0].id).toBe('cat-1');
      expect(categories[0].familyId).toBe('fam-1');
    });
  });

  describe('Family mutations', () => {
    it('should update a family name and type', () => {
      service.updateFamily('fam-1', { name: 'Revenus corrigé', type: 'income' });
      expect(service.families()[0].name).toBe('Revenus corrigé');
    });

    it('should delete a family and its categories', () => {
      const initialFamiliesCount = service.families().length;

      service.deleteFamily('fam-2');

      expect(service.families().length).toBe(initialFamiliesCount - 1);
      expect(service.categories().some((cat) => cat.familyId === 'fam-2')).toBe(false);
    });

    it('should add a new family', () => {
      const newFamily: Family = {
        id: 'fam-99',
        name: 'Test Family',
        type: 'expense',
        color: '#000000',
      };
      service.addFamily(newFamily);
      expect(service.families().length).toBe(5);
      expect(service.families()[4].id).toBe('fam-99');
    });
  });

  describe('Category mutations', () => {
    it('should add a new category', () => {
      const newCategory: Category = {
        id: 'cat-99',
        name: 'Test Category',
        familyId: 'fam-1',
        icon: '',
      };
      service.addCategory(newCategory);
      expect(service.categories().length).toBe(7);
    });

    it('should update a category name', () => {
      service.updateCategory('cat-1', { name: 'Salaire modifié' });
      expect(service.categories()[0].name).toBe('Salaire modifié');
    });

    it('should delete a category', () => {
      const initialCount = service.categories().length;
      service.deleteCategory('cat-1');
      expect(service.categories().length).toBe(initialCount - 1);
    });
  });

  describe('Category regularity', () => {
    const electricity = (): Category | undefined =>
      service.categories().find((category) => category.id === 'cat-4');

    it('sets the regularity without touching name, icon or family', () => {
      const before = electricity();

      service.setCategoryRegularity('cat-4', 'occasional');

      expect(electricity()).toEqual({ ...before, regularity: 'occasional' });
    });

    it('changes nothing for an unknown id', () => {
      const before = service.categories();

      service.setCategoryRegularity('unknown', 'fixed');

      expect(service.categories()).toEqual(before);
    });

    it('keeps the regularity when the category is renamed', () => {
      service.setCategoryRegularity('cat-4', 'occasional');

      service.updateCategory('cat-4', { name: 'Énergie' });

      expect(electricity()).toEqual(
        expect.objectContaining({ name: 'Énergie', regularity: 'occasional' }),
      );
    });
  });
});
