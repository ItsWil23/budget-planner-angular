import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { Categories } from './categories';
import { FamilyCard } from '../../components/ui/family-card/family-card';
import { CategoryService } from '../../services/category';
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

  it('should render subcategories for charges fixes family', async () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    // La famille "Charges fixes" (fam-2) devrait avoir 3 sous-catégories rendues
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
});
