import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { NEVER } from 'rxjs';
import { vi } from 'vitest';
import { Category, CategoryRegularity, Family } from '../../../models/category';

import { FamilyCard } from './family-card';

const REGULARITY_FR = {
  fieldLabel: '{{ name }}, régularité : {{ value }}',
  values: { fixed: 'Fixe', everyday: 'Courante', occasional: 'Ponctuelle' },
  help: {
    fixed: 'Tombe toute seule à une date connue, même si le montant bouge un peu.',
    everyday:
      "Dépenses du quotidien (courses, essence…), que leur montant varie ou non d'un mois à l'autre.",
    occasional: 'Ne revient pas tous les mois.',
  },
};

const REGULARITY_EN = {
  fieldLabel: '{{ name }} regularity: {{ value }}',
  values: { fixed: 'Fixed', everyday: 'Everyday', occasional: 'Occasional' },
  help: {
    fixed: 'Goes out on its own on a known date, even if the amount varies a little.',
    everyday:
      'Day-to-day spending (groceries, fuel…), whether or not the amount changes from month to month.',
    occasional: "Doesn't come back every month.",
  },
};

describe('FamilyCard', () => {
  let component: FamilyCard;
  let fixture: ComponentFixture<FamilyCard>;
  const family: Family = { id: '1', name: 'Alimentation', type: 'expense', color: '#e74c3c' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FamilyCard,
        TranslocoTestingModule.forRoot({
          langs: {
            fr: {
              familyCard: { emptyCategories: 'Aucune catégorie' },
              regularity: REGULARITY_FR,
            },
            en: { regularity: REGULARITY_EN },
          },
          translocoConfig: {
            availableLangs: ['fr', 'en'],
            defaultLang: 'fr',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FamilyCard);
    component = fixture.componentInstance;
    component.family = family;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the French empty state when there is no category', () => {
    const emptyState: HTMLElement = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState.textContent?.trim()).toBe('Aucune catégorie');
  });

  describe('family type', () => {
    function typeSelect(): HTMLSelectElement | null {
      return fixture.nativeElement.querySelector('select');
    }

    function badge(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.badge');
    }

    function startEditing(): void {
      fixture.nativeElement.querySelector('.family-info .btn-icon').click();
      fixture.detectChanges();
    }

    it('offers income, expense and saving in the type selector', () => {
      startEditing();
      const options = Array.from(typeSelect()?.querySelectorAll('option') ?? []);
      expect(options.map((option) => option.value)).toEqual(['income', 'expense', 'saving']);
    });

    it('preselects the saving option for a saving family', () => {
      fixture.componentRef.setInput('family', { ...family, type: 'saving' });
      fixture.detectChanges();
      startEditing();
      expect(typeSelect()?.value).toBe('saving');
    });

    it('emits the saving type when it is chosen and saved', () => {
      const emitted: { id: string; name: string; type: string }[] = [];
      component.editFamily.subscribe((payload) => emitted.push(payload));
      startEditing();
      const select = typeSelect() as HTMLSelectElement;
      select.value = 'saving';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      fixture.nativeElement.querySelector('.action-buttons .btn-primary').click();

      expect(emitted).toEqual([{ id: '1', name: 'Alimentation', type: 'saving' }]);
    });

    it.each([
      { type: 'income', badgeClass: true },
      { type: 'expense', badgeClass: false },
      { type: 'saving', badgeClass: false },
    ] as const)('shows a $type badge, coloured only for income', ({ type, badgeClass }) => {
      fixture.componentRef.setInput('family', { ...family, type });
      fixture.detectChanges();
      expect(badge()?.classList.contains('badge-success')).toBe(badgeClass);
    });
  });

  it('should focus the category input every time inline editing starts', async () => {
    fixture.componentRef.setInput('categories', [
      { id: 'cat-1', familyId: '1', name: 'Courses', icon: '' },
    ]);
    fixture.detectChanges();
    const editButton = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('.category-item .btn-icon-sm');
    const input = (): HTMLInputElement =>
      fixture.nativeElement.querySelector('.category-item input');

    for (let opening = 0; opening < 2; opening++) {
      editButton().click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.activeElement).toBe(input());

      input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
    }
  });

  describe('category regularity', () => {
    const courses: Category = { id: 'cat-1', familyId: '1', name: 'Courses', icon: '' };

    async function settle(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    async function render(
      regularity?: CategoryRegularity,
      type: Family['type'] = 'expense',
    ): Promise<void> {
      fixture.componentRef.setInput('family', { ...family, type });
      fixture.componentRef.setInput('categories', [{ ...courses, regularity }]);
      await settle();
    }

    function trigger(): HTMLButtonElement {
      return fixture.nativeElement.querySelector('#regularity-cat-1');
    }

    function label(): string | undefined {
      return fixture.nativeElement
        .querySelector('label.visually-hidden[for="regularity-cat-1"]')
        ?.textContent?.trim();
    }

    function options(): HTMLElement[] {
      return Array.from(fixture.nativeElement.querySelectorAll('[role="option"]'));
    }

    function optionTexts(selector: string): (string | undefined)[] {
      return options().map((option) => option.querySelector(selector)?.textContent?.trim());
    }

    async function open(): Promise<void> {
      trigger().click();
      await settle();
    }

    function emissions(): { id: string; regularity: CategoryRegularity }[] {
      const emitted: { id: string; regularity: CategoryRegularity }[] = [];
      component.changeRegularity.subscribe((payload) => emitted.push(payload));
      return emitted;
    }

    async function useEnglish(): Promise<void> {
      TestBed.inject(TranslocoService).setActiveLang('en');
      await settle();
    }

    it.each([
      { stored: undefined, shown: 'Courante' },
      { stored: 'fixed', shown: 'Fixe' },
      { stored: 'occasional', shown: 'Ponctuelle' },
    ] as const)('shows $shown when $stored is stored', async ({ stored, shown }) => {
      await render(stored);
      expect(trigger().textContent?.trim()).toBe(shown);
    });

    it('offers the three values in order with their help', async () => {
      await render();
      await open();

      expect(optionTexts('.select-option-label')).toEqual(['Fixe', 'Courante', 'Ponctuelle']);
      expect(optionTexts('.select-option-description')).toEqual([
        'Tombe toute seule à une date connue, même si le montant bouge un peu.',
        "Dépenses du quotidien (courses, essence…), que leur montant varie ou non d'un mois à l'autre.",
        'Ne revient pas tous les mois.',
      ]);
    });

    it('labels the field with the category name and its value, in the active language', async () => {
      await render();
      expect(label()).toBe('Courses, régularité : Courante');

      await render('fixed');
      expect(label()).toBe('Courses, régularité : Fixe');

      await useEnglish();
      expect(label()).toBe('Courses regularity: Fixed');
    });

    // En application, le dictionnaire arrive par HTTP : traduire avant produit des « Missing translation ».
    it('does not look up the option texts before the dictionary is loaded', async () => {
      const transloco = TestBed.inject(TranslocoService);
      vi.spyOn(transloco, 'selectTranslation').mockReturnValue(NEVER);
      const translate = vi.spyOn(transloco, 'translate');
      const pending = TestBed.createComponent(FamilyCard);
      pending.componentRef.setInput('family', family);
      pending.componentRef.setInput('categories', [courses]);
      pending.detectChanges();
      await pending.whenStable();

      const keys = translate.mock.calls.map(([key]) => String(key));
      expect(keys.filter((key) => key.startsWith('regularity.help.'))).toEqual([]);
    });

    it('translates the list when the language changes', async () => {
      await render();
      await useEnglish();

      expect(trigger().textContent?.trim()).toBe('Everyday');
    });

    it('emits the chosen regularity once', async () => {
      await render();
      const emitted = emissions();
      await open();

      options()[0].click();
      await settle();

      expect(emitted).toEqual([{ id: 'cat-1', regularity: 'fixed' }]);
    });

    it('emits nothing on Escape', async () => {
      await render();
      const emitted = emissions();
      await open();

      options()[1].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      await settle();

      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(emitted).toEqual([]);
    });

    it.each(['income', 'saving'] as const)('shows no list in a %s family', async (type) => {
      await render('fixed', type);

      expect(fixture.nativeElement.querySelector('app-select-field')).toBeNull();
      expect(fixture.nativeElement.querySelector('label.visually-hidden')).toBeNull();
    });

    it('keeps the list usable while the name is being edited', async () => {
      await render();
      const emitted = emissions();
      fixture.nativeElement.querySelector('.category-item .btn-icon-sm').click();
      await settle();
      expect(fixture.nativeElement.querySelector('.category-item input')).not.toBeNull();

      await open();
      options()[2].click();
      await settle();

      expect(emitted).toEqual([{ id: 'cat-1', regularity: 'occasional' }]);
    });
  });
});
