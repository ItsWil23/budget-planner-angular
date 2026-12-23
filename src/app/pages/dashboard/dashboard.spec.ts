import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  it('affiche l’en-tête en premier', async () => {
    await TestBed.configureTestingModule({
      imports: [
        Dashboard,
        TranslocoTestingModule.forRoot({
          langs: { fr: {} },
          translocoConfig: { availableLangs: ['fr'], defaultLang: 'fr' },
        }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();

    const page: HTMLElement = fixture.nativeElement;
    expect(page.firstElementChild?.tagName).toBe('APP-DASHBOARD-HEADER');
  });
});
