import { describe, it, expect } from 'vitest';
import type { Family, Subcategory } from '../models/category';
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

    it('should expose subcategories signal with initial mock data', () => {
      const subcategories = service.subcategories();
      expect(subcategories).toBeDefined();
      expect(subcategories.length).toBe(6); // 1 salaire + 3 charges fixes + 2 charges variables
      expect(subcategories[0].id).toBe('sub-1');
      expect(subcategories[0].familyId).toBe('fam-1');
    });
  });

  describe('Family mutations', () => {
    it('should update a family name and type', () => {
      service.updateFamily('fam-1', { name: 'Revenus corrigé', type: 'income' });
      expect(service.families()[0].name).toBe('Revenus corrigé');
    });

    it('should delete a family and its subcategories', () => {
      const initialFamiliesCount = service.families().length;

      service.deleteFamily('fam-2');

      expect(service.families().length).toBe(initialFamiliesCount - 1);
      expect(service.subcategories().some((sub) => sub.familyId === 'fam-2')).toBe(false);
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

  describe('Subcategory mutations', () => {
    it('should add a new subcategory', () => {
      const newSubcategory: Subcategory = {
        id: 'sub-99',
        name: 'Test Subcategory',
        familyId: 'fam-1',
        icon: '',
      };
      service.addSubcategory(newSubcategory);
      expect(service.subcategories().length).toBe(7);
    });

    it('should update a subcategory name', () => {
      service.updateSubcategory('sub-1', { name: 'Salaire modifié' });
      expect(service.subcategories()[0].name).toBe('Salaire modifié');
    });

    it('should delete a subcategory', () => {
      const initialCount = service.subcategories().length;
      service.deleteSubcategory('sub-1');
      expect(service.subcategories().length).toBe(initialCount - 1);
    });
  });
});
