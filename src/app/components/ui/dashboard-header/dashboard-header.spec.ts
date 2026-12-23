/// <reference types="vite/client" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Translation, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Dashboard } from '../../../pages/dashboard/dashboard';
import {
  DASHBOARD_CASES,
  DashboardCase,
  DashboardCaseServices,
  loadDashboardCase,
  systemDateOf,
} from '../../../pages/dashboard/dashboard-cases.testing';
import { BudgetService } from '../../../services/budget';
import { CategoryService } from '../../../services/category';
import { MonthContextService } from '../../../services/month-context';
import { TransactionService } from '../../../services/transaction';
import { DashboardHeader } from './dashboard-header';

// Vrais fichiers de traduction : une clé absente ou mal orthographiée fait échouer ces tests.
const LOCALE_FILES = import.meta.glob('../../../../../public/i18n/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function loadLocale(lang: 'fr' | 'en'): Translation {
  const entry = Object.entries(LOCALE_FILES).find(([path]) => path.endsWith(`/${lang}.json`));
  if (!entry) throw new Error(`Fichier de traduction introuvable : ${lang}.json`);
  return JSON.parse(entry[1]) as Translation;
}

/** Texte affiché, espaces insécables ramenés à une espace simple. */
function textOf(element: Element | null): string | null {
  return element ? (element.textContent ?? '').replace(/\s+/g, ' ').trim() : null;
}

const {
  normal,
  normalElec,
  unprepared,
  over,
  surplus,
  deficit,
  future,
  empty,
  savings,
  extremeLeft,
  pastMixed,
  case12,
} = DASHBOARD_CASES;

const NOTHING_PLANNED: DashboardCase = {
  monthKey: '2026-12',
  prepared: true,
  saving: { plannedCents: 0, actualCents: 0 },
  families: [{ name: 'Courses', categories: [['Courses', 'everyday', 0, 5000]] }],
};

describe('DashboardHeader', () => {
  let host: HTMLElement;
  let services: DashboardCaseServices;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { fr: loadLocale('fr'), en: loadLocale('en') },
          translocoConfig: {
            availableLangs: ['fr', 'en'],
            defaultLang: 'fr',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
      providers: [provideRouter([{ path: 'dashboard', component: Dashboard }])],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const loadCase = (testCase: DashboardCase): void => {
    // Date figée avant l'injection : MonthContextService la lit une seule fois, à sa construction.
    vi.setSystemTime(systemDateOf(testCase));
    services = {
      category: TestBed.inject(CategoryService),
      transaction: TestBed.inject(TransactionService),
      budget: TestBed.inject(BudgetService),
      monthContext: TestBed.inject(MonthContextService),
    };
    loadDashboardCase(services, testCase);
  };

  const render = async (
    testCase: DashboardCase,
    lang: 'fr' | 'en' = 'fr',
  ): Promise<ComponentFixture<DashboardHeader>> => {
    loadCase(testCase);
    TestBed.inject(TranslocoService).setActiveLang(lang);
    const fixture = TestBed.createComponent(DashboardHeader);
    host = fixture.nativeElement;
    await fixture.whenStable();
    return fixture;
  };

  const text = (selector: string): string | null => textOf(host.querySelector(selector));
  const rows = (): (string | null)[][] =>
    Array.from(host.querySelectorAll('.equation-row')).map((row) => [
      textOf(row.querySelector('dt')),
      textOf(row.querySelector('dd')),
    ]);
  const result = (): (string | null)[] => [text('.result dt'), text('.result dd')];
  const pills = (): (string | null)[] => Array.from(host.querySelectorAll('.pill')).map(textOf);
  const barLabel = (): string | null | undefined =>
    host.querySelector('app-plan-actual-bar [role="img"]')?.getAttribute('aria-label');

  it('nomme la section « Synthèse du mois » par un titre masqué', async () => {
    await render(normal);

    const title = host.querySelector('h2');
    expect(textOf(title)).toBe('Synthèse du mois');
    expect(title?.classList.contains('visually-hidden')).toBe(true);
    expect(host.querySelector('section')?.getAttribute('aria-labelledby')).toBe(title?.id);
  });

  describe('équation', () => {
    it('pose les dépenses prévues, réelles et réservées, puis le reste à dépenser', async () => {
      await render(normal);

      expect(rows()).toEqual([
        ['Dépenses prévues', '1 935,00 €'],
        ['− Dépenses réelles', '925,00 €'],
        ['− Réservé aux charges fixes', '790,00 €'],
      ]);
      expect(result()).toEqual(['= Reste à dépenser', '220,00 €']);
      expect(host.querySelector('.result.over')).toBeNull();
    });

    it('garde la ligne « Réservé » à 0 € quand toutes les charges fixes sont payées', async () => {
      await render(over);

      expect(rows()[2]).toEqual(['− Réservé aux charges fixes', '0,00 €']);
    });

    it.each([
      ['sans charge fixe', savings],
      ['mois passé sans charge fixe', surplus],
      ['mois passé avec des charges fixes', pastMixed],
    ])('n’affiche pas la ligne « Réservé » : %s', async (_, testCase) => {
      await render(testCase);

      expect(rows()).toHaveLength(2);
    });

    it.each([
      ['dépassement du mois courant', over, '= Dépassement', '175,00 €', true],
      ['mois passé en excédent', surplus, '= Non dépensé', '133,00 €', false],
      ['mois passé en déficit', deficit, '= Dépassement', '83,00 €', true],
      ['mois futur', future, '= Reste à dépenser', '858,63 €', false],
    ])('%s : résultat en valeur absolue', async (_, testCase, label, amount, isOver) => {
      await render(testCase);

      expect(result()).toEqual([label, amount]);
      expect(host.querySelector('.result.over') !== null).toBe(isOver);
    });
  });

  describe('repère de temps, barre et statut', () => {
    it.each([
      ['courant', normal, 'Jour 12 sur 31'],
      ['futur', future, 'Mois à venir'],
      ['passé', surplus, 'Mois terminé · bilan'],
    ])('mois %s', async (_, testCase, marker) => {
      await render(testCase);

      expect(text('.time')).toBe(marker);
    });

    it.each([
      ['normal', normal, 'warn', 'Proche de la limite', '89 % engagé'],
      ['future', future, 'ok', 'Sous le budget', '58 % engagé'],
      ['savings', savings, 'warn', 'Proche de la limite', '92 % du prévu'],
      ['pastMixed', pastMixed, 'ok', 'Dans le budget', '89 % du prévu'],
    ])('%s : statut et pourcentage', async (_, testCase, tone, status, percent) => {
      await render(testCase);

      expect(text('.status')).toBe(status);
      expect(host.querySelector('.status')?.classList.contains(tone)).toBe(true);
      expect(text('.percent')).toBe(percent);
      expect(barLabel()?.replace(/\s+/g, ' ')).toBe(`${status}, ${percent}`);
    });

    it('en dépassement, n’écrit que le pourcentage', async () => {
      await render(over);

      expect(host.querySelector('.status')).toBeNull();
      expect(text('.percent')).toBe('109 % engagé');
      expect(barLabel()?.replace(/\s+/g, ' ')).toBe('109 % engagé');
    });

    it('sans dépense prévue : ni barre, ni statut, ni pourcentage, mais le repère de temps', async () => {
      await render(NOTHING_PLANNED);

      expect(host.querySelector('app-plan-actual-bar')).toBeNull();
      expect(host.querySelector('.status')).toBeNull();
      expect(host.querySelector('.percent')).toBeNull();
      expect(text('.time')).toBe('Jour 12 sur 31');
      expect(result()).toEqual(['= Dépassement', '50,00 €']);
      expect(pills()).toEqual(['Courses +50,00 €']);
    });
  });

  describe('dérapages', () => {
    it('annonce plusieurs familles, triées par montant', async () => {
      await render(normalElec);

      expect(text('.overruns-title')).toBe('3 familles dépassées :');
      expect(pills()).toEqual(['Logement +50,00 €', 'Courses +45,00 €', 'Loisirs +12,00 €']);
    });

    it('annonce une seule catégorie', async () => {
      await render(case12);

      expect(text('.overruns-title')).toBe('1 catégorie dépassée :');
      expect(pills()).toEqual(['Sorties +10,00 €']);
    });

    it.each([
      ['familles', surplus, 'Aucune famille dépassée'],
      ['catégories', extremeLeft, 'Aucune catégorie dépassée'],
    ])('sans dérapage, coche et message : %s', async (_, testCase, message) => {
      await render(testCase);

      expect(text('.no-overrun')).toBe(message);
      expect(host.querySelector('.no-overrun svg')).not.toBeNull();
      expect(pills()).toEqual([]);
    });

    it.each<[string, DashboardCase, string]>([
      ['courant', empty, "Aucune dépense saisie pour l'instant."],
      ['futur', future, 'Aucune dépense saisie pour ce mois.'],
      ['passé', { ...empty, monthKey: '2026-11' }, 'Aucune dépense saisie pour ce mois.'],
    ])('sans dépense, mois %s', async (_, testCase, message) => {
      await render(testCase);

      expect(text('.no-spend')).toBe(message);
      expect(host.querySelector('.no-overrun')).toBeNull();
    });
  });

  describe('épargne et disponible réel', () => {
    it.each<[string, DashboardCase, string, string | null]>([
      ['sous l’objectif', normal, 'Épargné 200,00 € sur 400,00 €', null],
      ['objectif atteint', surplus, 'Épargné 400,00 € sur 400,00 €', 'Objectif atteint'],
      ['objectif dépassé', savings, 'Épargné 450,00 € sur 400,00 €', 'Objectif atteint · +50,00 €'],
      [
        'épargne sans prévu',
        { ...normal, saving: { plannedCents: 0, actualCents: 5000 } },
        'Épargné 50,00 € sur 0,00 €',
        null,
      ],
    ])('%s', async (_, testCase, amounts, goal) => {
      await render(testCase);

      expect(text('.savings-amounts')).toBe(amounts);
      expect(text('.savings-goal')).toBe(goal);
    });

    it('n’affiche pas la ligne d’épargne sans épargne prévue ni réelle', async () => {
      await render({ ...normal, saving: { plannedCents: 0, actualCents: 0 } });

      expect(host.querySelector('.savings')).toBeNull();
    });

    it('affiche la trésorerie du mois', async () => {
      await render(normal);

      expect(services.budget.monthSummary().actualClosingBalanceCents).toBe(-112500);
      expect(text('.available dt')).toBe('Disponible réel');
      expect(text('.available .amount')).toBe('−1 125,00 €');
      expect(text('.available .hint')).toBe("Trésorerie d'après vos saisies");
    });

    it('n’affiche pas le disponible réel d’un mois futur', async () => {
      await render(future);

      expect(host.querySelector('.available')).toBeNull();
      expect(textOf(host)).not.toContain('Disponible réel');
    });
  });

  describe('mois non préparé', () => {
    it('invite à préparer le mois, sans équation, barre, pilules ni épargne', async () => {
      await render({ ...unprepared, saving: { plannedCents: 0, actualCents: 5000 } });

      expect(text('h3')).toBe("Décembre n'est pas encore préparé");
      expect(text('.spent dt')).toBe('Déjà dépensé');
      expect(text('.spent .amount')).toBe('148,60 €');
      expect(text('.spent .hint')).toBe('3 transactions saisies');
      const link = host.querySelector('a');
      expect(textOf(link)).toBe('Préparer le mois');
      expect(link?.getAttribute('href')).toBe('/budget-mensuel');
      for (const selector of ['app-dashboard-equation', 'app-plan-actual-bar', '.pill', '.savings'])
        expect(host.querySelector(selector), selector).toBeNull();
    });

    it.each<[string, string, string | null, string | null]>([
      ['système', '2026-12', 'Jour 12 sur 31', '−148,60 €'],
      ['futur', '2027-01', 'Mois à venir', null],
      ['passé', '2026-11', null, '−148,60 €'],
    ])('mois %s : repère de temps et disponible réel', async (_, monthKey, marker, available) => {
      await render({ ...unprepared, monthKey });

      expect(text('.time')).toBe(marker);
      expect(text('.available .amount')).toBe(available);
      expect(text('.available .hint')).toBe(available && "Trésorerie d'après vos saisies");
    });

    it.each([
      [0, '0 transaction saisie'],
      [1, '1 transaction saisie'],
    ])('accorde %i transaction', async (count, expected) => {
      await render({
        ...unprepared,
        families: [{ name: 'Courses', categories: [['Courses', 'everyday', 0, count * 1000]] }],
      });

      expect(text('.spent .hint')).toBe(expected);
    });
  });

  describe('mises à jour', () => {
    it('suit une transaction ajoutée', async () => {
      const fixture = await render(normal);

      services.transaction.add({
        label: 'Marché',
        familyId: 'case-fam-2',
        categoryId: 'case-cat-3',
        date: '2026-12-12',
        amountCents: 1000,
      });
      await fixture.whenStable();

      expect(result()).toEqual(['= Reste à dépenser', '210,00 €']);
      expect(pills()[0]).toBe('Courses +55,00 €');
    });

    it('suit le mois affiché', async () => {
      const fixture = await render(normal);

      services.monthContext.setMonth('2027-01');
      await fixture.whenStable();

      expect(text('h3')).toBe("Janvier n'est pas encore préparé");
      expect(host.querySelector('app-dashboard-equation')).toBeNull();
    });
  });

  describe('en anglais', () => {
    it('traduit l’état normal', async () => {
      await render(normal, 'en');

      expect(rows().map(([label]) => label)).toEqual([
        'Planned',
        '− Spent',
        '− Reserved for fixed costs',
      ]);
      expect(text('.result dt')).toBe('= Left to spend');
      expect(text('.time')).toBe('Day 12 of 31');
      expect(barLabel()).toBe('Close to the limit, 89% committed');
      expect(text('.overruns-title')).toBe('2 groups over budget:');
      expect(text('.available dt')).toBe('Available');
    });

    it('suit un changement de langue : nom du mois, pluriel et libellés', async () => {
      const fixture = await render({
        ...unprepared,
        families: [{ name: 'Courses', categories: [['Courses', 'everyday', 0, 0]] }],
      });
      expect(text('.spent .hint')).toBe('0 transaction saisie');

      TestBed.inject(TranslocoService).setActiveLang('en');
      await fixture.whenStable();

      expect(text('h3')).toBe('December is not planned yet');
      expect(text('.spent .hint')).toBe('0 transactions');
      expect(text('a')).toBe('Plan the month');
    });
  });

  it('un clic sur une pilule reste sur le Dashboard et vise l’ancre de la ligne', async () => {
    loadCase(normal);
    const harness = await RouterTestingHarness.create('/dashboard');
    await harness.fixture.whenStable();
    const pill = harness.routeNativeElement?.querySelector<HTMLAnchorElement>('.pill');
    expect(pill?.getAttribute('href')).toBe('/dashboard#dashboard-family-case-fam-2');

    pill?.click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/dashboard#dashboard-family-case-fam-2');
    expect(harness.routeNativeElement?.querySelector('app-dashboard-header')).not.toBeNull();
  });
});
