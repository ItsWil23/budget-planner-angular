import { Injectable, signal } from '@angular/core';
import { Family, Subcategory } from '../models/category';
import { MOCK_FAMILIES, MOCK_SUBCATEGORIES } from '../mocks/mock-categories';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  // === ÉTAT INITIAL (signaux en lecture seule exposés) ===
  private readonly _families = signal<Family[]>(MOCK_FAMILIES);
  private readonly _subcategories = signal<Subcategory[]>(MOCK_SUBCATEGORIES);

  readonly families = this._families.asReadonly();
  readonly subcategories = this._subcategories.asReadonly();

  // Méthodes de mutation pour les familles
  updateFamily(id: string, payload: { name: string; type: Family['type'] }): void {
    this._families.update((fams) =>
      fams.map((fam) => (fam.id === id ? { ...fam, name: payload.name, type: payload.type } : fam)),
    );
  }

  deleteFamily(id: string): void {
    // Supprimer la famille et toutes ses sous-catégories
    this._families.update((fams) => fams.filter((fam) => fam.id !== id));
    this._subcategories.update((subs) => subs.filter((sub) => sub.familyId !== id));
  }

  addFamily(family: Family): void {
    this._families.update((fams) => [...fams, family]);
  }

  // Méthodes de mutation pour les sous-catégories
  addSubcategory(subcategory: Subcategory): void {
    this._subcategories.update((subs) => [...subs, subcategory]);
  }

  updateSubcategory(id: string, payload: { name: string; icon?: string }): void {
    this._subcategories.update((subs) =>
      subs.map((sub) => (sub.id === id ? { ...sub, ...payload } : sub)),
    );
  }

  deleteSubcategory(id: string): void {
    this._subcategories.update((subs) => subs.filter((sub) => sub.id !== id));
  }

  // Méthode pour filtrer les sous-catégories par famille
  getSubcategoriesForFamily(familyId: string): Subcategory[] {
    return this._subcategories().filter((sub) => sub.familyId === familyId);
  }
}
