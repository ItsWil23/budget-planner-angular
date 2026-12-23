import {
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  Output,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  Family,
  FamilyType,
  Category,
  CategoryRegularity,
  getCategoryRegularity,
} from '../../../models/category';
import { SelectField, SelectFieldOption } from '../select-field/select-field';

/** Ordre d'affichage des options de la liste « Régularité ». */
const REGULARITIES: readonly CategoryRegularity[] = ['fixed', 'everyday', 'occasional'];

/** Clé de traduction du badge pour chaque type : seul le revenu porte une couleur (`badge-success`). */
const BADGE_KEYS: Record<FamilyType, string> = {
  income: 'familyCard.badge.income',
  expense: 'familyCard.badge.expense',
  saving: 'familyCard.badge.saving',
};

@Component({
  selector: 'app-family-card',
  imports: [FormsModule, SelectField, TranslocoPipe],
  templateUrl: './family-card.html',
  styleUrl: './family-card.scss',
})
export class FamilyCard {
  @Input() family!: Family;
  @Input() categories: Category[] = [];

  @Output() editFamily = new EventEmitter<{ id: string; name: string; type: string }>();
  @Output() deleteFamily = new EventEmitter<string>();
  @Output() addCategory = new EventEmitter<{ familyId: string; label: string }>();
  @Output() editCategory = new EventEmitter<{ id: string; label: string }>();
  @Output() deleteCategory = new EventEmitter<string>();
  @Output() changeRegularity = new EventEmitter<{ id: string; regularity: CategoryRegularity }>();

  protected readonly badgeKeys = BADGE_KEYS;
  protected readonly regularityOf = getCategoryRegularity;

  private readonly injector = inject(Injector);
  private readonly transloco = inject(TranslocoService);
  private readonly translation = toSignal(this.transloco.selectTranslation());

  protected readonly regularityOptions = computed<SelectFieldOption[]>(() => {
    // Dépendance au dictionnaire actif : les options sont retraduites au changement de langue,
    // et rien n'est traduit avant son chargement.
    if (!this.translation()) return [];
    return REGULARITIES.map((value) => ({
      value,
      label: this.transloco.translate(`regularity.values.${value}`),
      description: this.transloco.translate(`regularity.help.${value}`),
    }));
  });
  private readonly categoryInput = viewChild<ElementRef<HTMLInputElement>>('categoryInput');

  protected readonly isEditingFamily = signal(false);
  protected readonly editingCategoryId = signal<string | null>(null);
  protected readonly newCategoryLabel = signal('');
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

  protected onAddCategory() {
    this.addCategory.emit({
      familyId: this.family.id,
      label: this.newCategoryLabel(),
    });
    this.newCategoryLabel.set('');
  }

  protected startEditingCategory(id: string) {
    this.editingCategoryId.set(id);
    afterNextRender(() => this.categoryInput()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected saveCategory(id: string, newLabel: string) {
    this.editCategory.emit({
      id: id,
      label: newLabel,
    });
    this.editingCategoryId.set(null);
  }

  protected onDeleteCategory(id: string) {
    this.deleteCategory.emit(id);
  }

  protected regularityFieldId(categoryId: string): string {
    return `regularity-${categoryId}`;
  }

  protected onRegularityChange(id: string, value: string): void {
    const regularity = REGULARITIES.find((candidate) => candidate === value);
    if (regularity) this.changeRegularity.emit({ id, regularity });
  }
}
