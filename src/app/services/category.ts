import { Injectable, signal } from '@angular/core';
import { Family, Category, CategoryRegularity } from '../models/category';
import { MOCK_FAMILIES, MOCK_CATEGORIES } from '../mocks/mock-categories';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  // === ÉTAT INITIAL (signaux en lecture seule exposés) ===
  private readonly _families = signal<Family[]>(MOCK_FAMILIES);
  private readonly _categories = signal<Category[]>(MOCK_CATEGORIES);

  readonly families = this._families.asReadonly();
  readonly categories = this._categories.asReadonly();

  // Méthodes de mutation pour les familles
  updateFamily(id: string, payload: { name: string; type: Family['type'] }): void {
    this._families.update((fams) =>
      fams.map((fam) => (fam.id === id ? { ...fam, name: payload.name, type: payload.type } : fam)),
    );
  }

  deleteFamily(id: string): void {
    // Supprimer la famille et toutes ses catégories
    this._families.update((fams) => fams.filter((fam) => fam.id !== id));
    this._categories.update((cats) => cats.filter((cat) => cat.familyId !== id));
  }

  addFamily(family: Family): void {
    this._families.update((fams) => [...fams, family]);
  }

  // Méthodes de mutation pour les catégories
  addCategory(category: Category): void {
    this._categories.update((cats) => [...cats, category]);
  }

  updateCategory(id: string, payload: { name: string; icon?: string }): void {
    this._categories.update((cats) =>
      cats.map((cat) => (cat.id === id ? { ...cat, ...payload } : cat)),
    );
  }

  setCategoryRegularity(id: string, regularity: CategoryRegularity): void {
    this._categories.update((cats) =>
      cats.map((cat) => (cat.id === id ? { ...cat, regularity } : cat)),
    );
  }

  deleteCategory(id: string): void {
    this._categories.update((cats) => cats.filter((cat) => cat.id !== id));
  }

  // Méthode pour filtrer les catégories par famille
  getCategoriesForFamily(familyId: string): Category[] {
    return this._categories().filter((cat) => cat.familyId === familyId);
  }
}
