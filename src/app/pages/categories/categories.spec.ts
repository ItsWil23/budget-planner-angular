import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { Categories } from './categories';
import { FamilyCard } from '../../components/ui/family-card/family-card';
import { BudgetService } from '../../services/budget';
import { CategoryService } from '../../services/category';
import { MonthContextService } from '../../services/month-context';
import { TopbarActionService } from '../../services/topbar-action';

describe('Categories', () => {
  let component: Categories;
  let fixture: ComponentFixture<Categories>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        Categories,
        FamilyCard,
        TranslocoTestingModule.forRoot({
          langs: {
            fr: {
              categories: { title: 'Catégories' },
              regularity: {
                fieldLabel: 'Régularité de {{ name }} : {{ value }}',
                values: { fixed: 'Fixe', everyday: 'Au quotidien', occasional: 'Ponctuelle' },
                help: { fixed: 'Aide fixe', everyday: 'Aide courante', occasional: 'Aide rare' },
              },
            },
          },
          translocoConfig: { availableLangs: ['fr', 'en'], defaultLang: 'fr' },
          preloadLangs: true,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Categories);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render families from service', async () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    // Vérifier que les cartes de familles sont rendues (4 familles initiales)
    const cardElements = compiled.querySelectorAll('app-family-card');
    expect(cardElements.length).toBe(4);
  });

  it('should render categories for charges fixes family', async () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    // La famille "Charges fixes" (fam-2) devrait avoir 3 catégories rendues
    expect(compiled.textContent).toContain('Loyer');
    expect(compiled.textContent).toContain('Internet');
    expect(compiled.textContent).toContain('Électricité');
  });

  it('should switch a family to the saving type from the card editor', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const card = compiled.querySelectorAll('app-family-card')[1];
    (card.querySelector('.family-info .btn-icon') as HTMLButtonElement).click();
    fixture.detectChanges();
    const select = card.querySelector('select') as HTMLSelectElement;
    expect(Array.from(select.options).map((option) => option.value)).toEqual([
      'income',
      'expense',
      'saving',
    ]);
    select.value = 'saving';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    (card.querySelector('.action-buttons .btn-primary') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(TestBed.inject(CategoryService).families()[1].type).toBe('saving');
  });

  it('should render the add button once in the page header', () => {
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('.page-header .btn');
    expect(buttons.length).toBe(1);
  });

  it('should register its add button with the topbar action service', () => {
    const service = TestBed.inject(TopbarActionService);
    expect(service.action()).not.toBeNull();
  });

  it('should unregister its add button when destroyed', () => {
    const service = TestBed.inject(TopbarActionService);
    fixture.destroy();

    expect(service.action()).toBeNull();
  });

  describe('category regularity', () => {
    // Mois lointain : jamais passé (la réserve s'applique) et sans aucune transaction.
    const MONTH = '2099-01';
    let budget: BudgetService;
    let categories: CategoryService;

    async function settle(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    beforeEach(async () => {
      TestBed.inject(MonthContextService).setMonth(MONTH);
      budget = TestBed.inject(BudgetService);
      categories = TestBed.inject(CategoryService);
      budget.setPlannedAmount(MONTH, 'cat-4', 10000);
      await settle();
    });

    function trigger(categoryId: string): HTMLButtonElement {
      return fixture.nativeElement.querySelector(`#regularity-${categoryId}`);
    }

    function shown(categoryId: string): string | undefined {
      return trigger(categoryId).textContent?.trim();
    }

    function options(): HTMLElement[] {
      return Array.from(fixture.nativeElement.querySelectorAll('[role="option"]'));
    }

    async function choose(categoryId: string, label: string): Promise<void> {
      trigger(categoryId).click();
      await settle();
      options()
        .find(
          (option) => option.querySelector('.select-option-label')?.textContent?.trim() === label,
        )
        ?.click();
      await settle();
    }

    async function press(target: HTMLElement, key: string): Promise<void> {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await settle();
    }

    function regularityOf(categoryId: string): string | undefined {
      return categories.categories().find((category) => category.id === categoryId)?.regularity;
    }

    function electricity() {
      return budget
        .monthSummary()
        .families.flatMap((family) => family.categories)
        .find((category) => category.categoryId === 'cat-4');
    }

    async function setFamilyType(type: 'income' | 'expense'): Promise<void> {
      categories.updateFamily('fam-2', { name: 'Charges fixes', type });
      await settle();
    }

    it('updates the hidden label after a choice', async () => {
      const label = (): string | undefined =>
        fixture.nativeElement.querySelector('label[for="regularity-cat-5"]')?.textContent?.trim();
      expect(label()).toBe('Régularité de Courses : Au quotidien');

      await choose('cat-5', 'Fixe');

      expect(label()).toBe('Régularité de Courses : Fixe');
    });

    it('updates the month summary as the regularity of Électricité changes', async () => {
      expect(budget.monthSummary().reservedFixedCents).toBe(10000);
      expect(electricity()?.isFixed).toBe(true);

      for (const [label, reserved, isFixed] of [
        ['Au quotidien', 0, false],
        ['Ponctuelle', 0, false],
        ['Fixe', 10000, true],
      ] as const) {
        await choose('cat-4', label);

        expect(shown('cat-4')).toBe(label);
        expect(budget.monthSummary().reservedFixedCents).toBe(reserved);
        expect(electricity()?.isFixed).toBe(isFixed);
      }
    });

    it('changes the regularity from the keyboard', async () => {
      await press(trigger('cat-5'), 'ArrowDown');
      await press(document.activeElement as HTMLElement, 'ArrowUp');
      await press(document.activeElement as HTMLElement, 'Enter');

      expect(regularityOf('cat-5')).toBe('fixed');
      expect(shown('cat-5')).toBe('Fixe');
      expect(document.activeElement).toBe(trigger('cat-5'));
    });

    it('gives an added category no regularity and lets it become fixed', async () => {
      const card = fixture.nativeElement.querySelectorAll('app-family-card')[1] as HTMLElement;
      const input = card.querySelector('.add-form input') as HTMLInputElement;
      input.value = 'Assurance';
      input.dispatchEvent(new Event('input'));
      card.querySelector('.add-form')?.dispatchEvent(new Event('submit', { cancelable: true }));
      await settle();
      const added = categories.categories().find((category) => category.name === 'Assurance');

      expect(added?.regularity).toBeUndefined();
      expect(shown(added?.id ?? '')).toBe('Au quotidien');

      await choose(added?.id ?? '', 'Fixe');

      expect(regularityOf(added?.id ?? '')).toBe('fixed');
    });

    it('restores the regularity when a family goes back to expense', async () => {
      await setFamilyType('income');
      expect(trigger('cat-4')).toBeNull();

      await setFamilyType('expense');

      expect(shown('cat-4')).toBe('Fixe');
    });
  });
});
