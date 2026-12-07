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
