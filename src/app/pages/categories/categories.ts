import {
  Component,
  DestroyRef,
  TemplateRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { CategoryService } from '../../services/category';
import { TopbarActionService } from '../../services/topbar-action';
import { FamilyType, Category, CategoryRegularity } from '../../models/category';
import { FamilyCard } from '../../components/ui/family-card/family-card';

@Component({
  selector: 'app-categories',
  imports: [FamilyCard, NgTemplateOutlet, TranslocoPipe],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class Categories {
  protected readonly categoryService = inject(CategoryService);
  protected readonly families = this.categoryService.families;

  private readonly topbarAction = inject(TopbarActionService);
  protected readonly addButton = viewChild.required<TemplateRef<unknown>>('addButton');
  private registeredAddButton: TemplateRef<unknown> | null = null;

  constructor() {
    // Le bouton est partagé avec la topbar (affichée seulement entre 500px et 767px) : il est enregistré après le rendu.
    afterNextRender(() => {
      this.registeredAddButton = this.addButton();
      this.topbarAction.register(this.registeredAddButton);
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.registeredAddButton) {
        this.topbarAction.unregister(this.registeredAddButton);
      }
    });
  }

  // === GESTION DES FAMILLES ===

  protected onEditFamily(payload: { id: string; name: string; type: string }) {
    this.categoryService.updateFamily(payload.id, {
      name: payload.name,
      type: payload.type as FamilyType,
    });
  }

  protected onDeleteFamily(id: string) {
    this.categoryService.deleteFamily(id);
  }

  // === GESTION DES CATÉGORIES ===

  protected onAddCategory(payload: { familyId: string; label: string }) {
    if (!payload.label.trim()) return;

    const newId = `cat-${Date.now()}`; // ID temporaire pour la phase A
    this.categoryService.addCategory({
      id: newId,
      name: payload.label.trim(),
      familyId: payload.familyId,
      icon: '',
    });
  }

  protected onEditCategory(payload: { id: string; label: string }) {
    if (!payload.label.trim()) return;

    this.categoryService.updateCategory(payload.id, {
      name: payload.label.trim(),
    });
  }

  protected onDeleteCategory(id: string) {
    this.categoryService.deleteCategory(id);
  }

  protected onChangeRegularity(payload: { id: string; regularity: CategoryRegularity }): void {
    this.categoryService.setCategoryRegularity(payload.id, payload.regularity);
  }

  // === UTILITAIRE ===

  protected getCategoriesForFamily(familyId: string): Category[] {
    return this.categoryService.getCategoriesForFamily(familyId);
  }
}
