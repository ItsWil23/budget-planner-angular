import {
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  Output,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Family, FamilyType, Subcategory } from '../../../models/category';

/** Clé de traduction du badge pour chaque type : seul le revenu porte une couleur (`badge-success`). */
const BADGE_KEYS: Record<FamilyType, string> = {
  income: 'familyCard.badge.income',
  expense: 'familyCard.badge.expense',
  saving: 'familyCard.badge.saving',
};

@Component({
  selector: 'app-family-card',
  imports: [TranslocoPipe],
  templateUrl: './family-card.html',
  styleUrl: './family-card.scss',
})
export class FamilyCard {
  @Input() family!: Family;
  @Input() subcategories: Subcategory[] = [];

  @Output() editFamily = new EventEmitter<{ id: string; name: string; type: string }>();
  @Output() deleteFamily = new EventEmitter<string>();
  @Output() addSubcategory = new EventEmitter<{ familyId: string; label: string }>();
  @Output() editSubcategory = new EventEmitter<{ id: string; label: string }>();
  @Output() deleteSubcategory = new EventEmitter<string>();

  protected readonly badgeKeys = BADGE_KEYS;

  private readonly injector = inject(Injector);
  private readonly subcategoryInput = viewChild<ElementRef<HTMLInputElement>>('subcategoryInput');

  protected readonly isEditingFamily = signal(false);
  protected readonly editingSubcategoryId = signal<string | null>(null);
  protected readonly newSubcategoryLabel = signal('');
  protected readonly editValues = signal({ name: '', type: '' });

  protected startEditingFamily() {
    this.editValues.set({ name: this.family.name, type: this.family.type });
    this.isEditingFamily.set(true);
  }

  protected saveFamily() {
    const values = this.editValues();
    this.editFamily.emit({
      id: this.family.id,
      name: values.name,
      type: values.type,
    });
    this.isEditingFamily.set(false);
  }

  protected cancelEditFamily() {
    this.isEditingFamily.set(false);
  }

  protected onDeleteFamily() {
    this.deleteFamily.emit(this.family.id);
  }

  protected onAddSubcategory() {
    this.addSubcategory.emit({
      familyId: this.family.id,
      label: this.newSubcategoryLabel(),
    });
    this.newSubcategoryLabel.set('');
  }

  protected startEditingSubcategory(id: string) {
    this.editingSubcategoryId.set(id);
    afterNextRender(() => this.subcategoryInput()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected saveSubcategory(id: string, newLabel: string) {
    this.editSubcategory.emit({
      id: id,
      label: newLabel,
    });
    this.editingSubcategoryId.set(null);
  }

  protected onDeleteSubcategory(id: string) {
    this.deleteSubcategory.emit(id);
  }
}
