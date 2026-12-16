import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Category } from '../../../models/category';

import { CategoryCard } from './category-card';

describe('CategoryCard', () => {
  let component: CategoryCard;
  let fixture: ComponentFixture<CategoryCard>;
  const category: Category = { id: '1', name: 'Alimentation', type: 'expense', color: '#e74c3c' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CategoryCard,
        TranslocoTestingModule.forRoot({
          langs: {
            fr: {
              categoryCard: { emptySubcategories: 'Aucune sous-catégorie' },
            },
          },
          translocoConfig: { availableLangs: ['fr', 'en'], defaultLang: 'fr' },
          preloadLangs: true,
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryCard);
    component = fixture.componentInstance;
    component.category = category;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the French empty state when there is no subcategory', () => {
    const emptyState: HTMLElement = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState.textContent?.trim()).toBe('Aucune sous-catégorie');
  });

  describe('category type', () => {
    function typeSelect(): HTMLSelectElement | null {
      return fixture.nativeElement.querySelector('select');
    }

    function badge(): HTMLElement | null {
      return fixture.nativeElement.querySelector('.badge');
    }

    function startEditing(): void {
      fixture.nativeElement.querySelector('.category-info .btn-icon').click();
      fixture.detectChanges();
    }

    it('offers income, expense and saving in the type selector', () => {
      startEditing();
      const options = Array.from(typeSelect()?.querySelectorAll('option') ?? []);
      expect(options.map((option) => option.value)).toEqual(['income', 'expense', 'saving']);
    });

    it('preselects the saving option for a saving category', () => {
      fixture.componentRef.setInput('category', { ...category, type: 'saving' });
      fixture.detectChanges();
      startEditing();
      expect(typeSelect()?.value).toBe('saving');
    });

    it('emits the saving type when it is chosen and saved', () => {
      const emitted: { id: string; name: string; type: string }[] = [];
      component.editCategory.subscribe((payload) => emitted.push(payload));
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
      fixture.componentRef.setInput('category', { ...category, type });
      fixture.detectChanges();
      expect(badge()?.classList.contains('badge-success')).toBe(badgeClass);
    });
  });

  it('should focus the subcategory input every time inline editing starts', async () => {
    fixture.componentRef.setInput('subcategories', [
      { id: 'sub-1', categoryId: '1', name: 'Courses', icon: '' },
    ]);
    fixture.detectChanges();
    const editButton = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('.subcategory-item .btn-icon-sm');
    const input = (): HTMLInputElement =>
      fixture.nativeElement.querySelector('.subcategory-item input');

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
});
