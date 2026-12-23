import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Category, Family, FamilyType } from '../../models/category';
import {
  BudgetCategorySummary,
  BudgetFamilySummary,
  BudgetMonthSummary,
} from '../../models/budget-summary';
import { BudgetService } from '../../services/budget';
import { CategoryService } from '../../services/category';
import { MonthContextService } from '../../services/month-context';
import { TransactionService } from '../../services/transaction';
import {
  DASHBOARD_CASES,
  DashboardCase,
  DashboardCaseId,
  DashboardCaseServices,
  loadDashboardCase,
  systemDateOf,
} from './dashboard-cases.testing';
import {
  DashboardLevel,
  DashboardLine,
  MonthPhase,
  MonthStatus,
  buildExpenseLines,
  dashboardLineAnchorId,
  getDashboardLevel,
  getMonthPhase,
  getMonthStatus,
  getMonthTiming,
  getOverruns,
  hasFixedExpenses,
  pluralForm,
} from './dashboard-view';

interface CategoryFigures {
  planned?: number;
  actual?: number;
  reserved?: number;
  isFixed?: boolean;
}

function familySummary(
  familyId: string,
  familyType: FamilyType,
  figures: readonly CategoryFigures[],
): BudgetFamilySummary {
  const categories = figures.map(
    ({ planned = 0, actual = 0, reserved = 0, isFixed = false }, index): BudgetCategorySummary => ({
      familyId,
      categoryId: `${familyId}-cat-${index + 1}`,
      familyType,
      plannedAmountCents: planned,
      actualAmountCents: actual,
      varianceCents: actual - planned,
      consumptionRate: undefined,
      status: undefined,
      reservedFixedCents: reserved,
      isFixed,
    }),
  );
  const sum = (pick: (category: BudgetCategorySummary) => number): number =>
    categories.reduce((total, category) => total + pick(category), 0);
  const planned = sum((category) => category.plannedAmountCents);
  const actual = sum((category) => category.actualAmountCents);
  return {
    familyId,
    familyType,
    plannedAmountCents: planned,
    actualAmountCents: actual,
    varianceCents: actual - planned,
    consumptionRate: undefined,
    status: undefined,
    categories,
    reservedFixedCents: sum((category) => category.reservedFixedCents),
    nonFixedPlannedCents: 0,
    nonFixedActualCents: 0,
    isFullyFixed: false,
  };
}

function monthSummary(families: BudgetFamilySummary[]): BudgetMonthSummary {
  return {
    monthKey: '2026-12',
    families,
    incomePlannedCents: 0,
    expensePlannedCents: 0,
    savingPlannedCents: 0,
    expenseActualCents: 0,
    savingActualCents: 0,
    reservedFixedCents: 0,
    remainingToSpendCents: 0,
    unallocatedCents: 0,
    openingBalanceCents: 0,
    actualClosingBalanceCents: 0,
    budgetedClosingBalanceCents: 0,
  };
}

/** Noms dérivés des identifiants : « Nom de <id> ». */
function namesOf(families: readonly BudgetFamilySummary[]): {
  families: Family[];
  categories: Category[];
} {
  return {
    families: families.map(({ familyId, familyType }) => ({
      id: familyId,
      name: `Nom de ${familyId}`,
      type: familyType,
      color: '',
    })),
    categories: families.flatMap((family) =>
      family.categories.map(({ categoryId, familyId }) => ({
        id: categoryId,
        name: `Nom de ${categoryId}`,
        familyId,
        icon: '',
      })),
    ),
  };
}

function line(name: string, plannedCents: number, actualCents: number): DashboardLine {
  return {
    id: name,
    name,
    plannedCents,
    actualCents,
    reservedCents: 0,
    committedCents: actualCents,
    overrunCents: Math.max(actualCents - plannedCents, 0),
  };
}

describe('phase du mois affiché', () => {
  const SYSTEM = '2026-12';

  it.each<[string, MonthPhase]>([
    ['2026-11', 'past'],
    ['2026-12', 'current'],
    ['2027-01', 'future'],
  ])('un mois préparé %s est %s', (monthKey, phase) => {
    expect(getMonthPhase(monthKey, SYSTEM, true)).toBe(phase);
  });

  it.each(['2026-11', '2026-12', '2027-01'])(
    'un mois non préparé %s est unprepared, quelle que soit sa date',
    (monthKey) => {
      expect(getMonthPhase(monthKey, SYSTEM, false)).toBe('unprepared');
    },
  );

  it('situe le mois dans le temps, sans tenir compte de sa préparation', () => {
    expect(
      ['2026-11', '2026-12', '2027-01'].map((monthKey) => getMonthTiming(monthKey, SYSTEM)),
    ).toEqual(['past', 'current', 'future']);
  });
});

describe('niveau affiché', () => {
  const expenseFamilies = (count: number): BudgetFamilySummary[] =>
    Array.from({ length: count }, (_, index) => familySummary(`fam-${index}`, 'expense', [{}]));

  it('affiche les catégories sous 4 familles de dépense ayant une catégorie', () => {
    const families = [
      ...expenseFamilies(3),
      familySummary('fam-vide', 'expense', []),
      familySummary('fam-revenus', 'income', [{}]),
      familySummary('fam-epargne', 'saving', [{}]),
    ];

    expect(getDashboardLevel(families)).toBe('categories');
  });

  it('affiche les familles à partir de 4', () => {
    expect(getDashboardLevel(expenseFamilies(4))).toBe('families');
  });
});

describe('lignes au niveau affiché', () => {
  const families = [
    familySummary('revenus', 'income', [{ planned: 200000, actual: 250000 }]),
    familySummary('logement', 'expense', [
      { planned: 75000, reserved: 75000, isFixed: true },
      { planned: 8000, actual: 13000, isFixed: true },
    ]),
    familySummary('epargne', 'saving', [{ planned: 10000, actual: 20000 }]),
  ];

  it('agrège chaque famille de dépense : le dérapage compte la réserve, même si le réel est sous le prévu', () => {
    expect(buildExpenseLines(monthSummary(families), 'families', namesOf(families), true)).toEqual([
      {
        id: 'logement',
        name: 'Nom de logement',
        plannedCents: 83000,
        actualCents: 13000,
        reservedCents: 75000,
        committedCents: 88000,
        overrunCents: 5000,
      },
    ]);
  });

  it('détaille les catégories de dépense, dans l’ordre des familles puis des catégories', () => {
    const lines = buildExpenseLines(monthSummary(families), 'categories', namesOf(families), true);

    expect(lines.map(({ id, name, overrunCents }) => ({ id, name, overrunCents }))).toEqual([
      { id: 'logement-cat-1', name: 'Nom de logement-cat-1', overrunCents: 0 },
      { id: 'logement-cat-2', name: 'Nom de logement-cat-2', overrunCents: 5000 },
    ]);
  });

  it('n’est pas en dérapage quand l’engagé est égal au prévu', () => {
    const exact = [familySummary('courses', 'expense', [{ planned: 5000, actual: 5000 }])];

    const [exactLine] = buildExpenseLines(monthSummary(exact), 'families', namesOf(exact), true);

    expect(exactLine.overrunCents).toBe(0);
  });

  it.each([
    { opened: true, overrunCents: 5000 },
    { opened: false, overrunCents: 0 },
  ])(
    'réel sans prévu, mois préparé $opened : dérapage de $overrunCents',
    ({ opened, overrunCents }) => {
      const unplanned = [familySummary('courses', 'expense', [{ actual: 5000 }])];

      const [unplannedLine] = buildExpenseLines(
        monthSummary(unplanned),
        'categories',
        namesOf(unplanned),
        opened,
      );

      expect(unplannedLine.overrunCents).toBe(overrunCents);
    },
  );
});

describe('dérapages', () => {
  it('garde les seules lignes en dérapage, du plus grand au plus petit montant', () => {
    const lines = [line('Petit', 1000, 1100), line('Aucun', 1000, 900), line('Grand', 1000, 3000)];

    expect(getOverruns(lines, 'fr').map(({ name }) => name)).toEqual(['Grand', 'Petit']);
  });

  it('départage les montants égaux par le prévu le plus élevé, puis par le nom', () => {
    const lines = [
      line('Vêtements', 10000, 11000),
      line('Éducation', 10000, 11000),
      line('Logement', 20000, 21000),
    ];

    // Tri de la langue : « É » se range avec « E », donc avant « V ».
    expect(getOverruns(lines, 'fr').map(({ name }) => name)).toEqual([
      'Logement',
      'Éducation',
      'Vêtements',
    ]);
  });

  it('ne modifie pas la liste reçue', () => {
    const lines = [line('Petit', 1000, 1100), line('Grand', 1000, 3000)];

    getOverruns(lines, 'fr');

    expect(lines.map(({ name }) => name)).toEqual(['Petit', 'Grand']);
  });
});

describe('statut global', () => {
  const PLANNED = 100000;

  it.each<[number, MonthPhase, MonthStatus]>([
    [0, 'current', { kind: 'underBudget', tone: 'ok', percent: 0 }],
    [80000, 'current', { kind: 'underBudget', tone: 'ok', percent: 80 }],
    [80001, 'current', { kind: 'nearLimit', tone: 'warn', percent: 80 }],
    [99600, 'current', { kind: 'nearLimit', tone: 'warn', percent: 99 }],
    [100000, 'current', { kind: 'planReached', tone: 'neutral', percent: 100 }],
    [100200, 'current', { kind: 'over', tone: 'over', percent: 101 }],
    [99600, 'future', { kind: 'nearLimit', tone: 'warn', percent: 99 }],
    [99600, 'past', { kind: 'withinBudget', tone: 'ok', percent: 99 }],
    [100000, 'past', { kind: 'withinBudget', tone: 'ok', percent: 100 }],
    [100001, 'past', { kind: 'over', tone: 'over', percent: 101 }],
  ])('engagé %i sur 100000, mois %s', (committedCents, phase, expected) => {
    expect(getMonthStatus(committedCents, PLANNED, phase)).toEqual(expected);
  });

  it('n’existe pas sans dépense prévue', () => {
    expect(getMonthStatus(5000, 0, 'current')).toBeNull();
  });

  it('arrondit exactement un demi pour cent au-dessus', () => {
    expect(getMonthStatus(125, 1000, 'current')?.percent).toBe(13);
  });
});

describe('charges fixes du mois', () => {
  it('compte une catégorie fixe même sans prévu ni réel', () => {
    expect(hasFixedExpenses([familySummary('logement', 'expense', [{ isFixed: true }])])).toBe(
      true,
    );
  });

  it('est faux sans catégorie fixe', () => {
    expect(hasFixedExpenses([familySummary('courses', 'expense', [{ planned: 1000 }])])).toBe(
      false,
    );
  });
});

describe('forme plurielle', () => {
  it.each([
    [0, 'fr', 'one'],
    [1, 'fr', 'one'],
    [2, 'fr', 'other'],
    [1000000, 'fr', 'other'],
    [0, 'en', 'other'],
    [1, 'en', 'one'],
    [2, 'en', 'other'],
  ])('%i en %s : %s', (count, lang, form) => {
    expect(pluralForm(count, lang)).toBe(form);
  });
});

describe('ancre d’une ligne', () => {
  it('distingue les familles et les catégories', () => {
    expect(dashboardLineAnchorId('families', 'fam-1')).toBe('dashboard-family-fam-1');
    expect(dashboardLineAnchorId('categories', 'cat-1')).toBe('dashboard-category-cat-1');
  });
});

describe('jeux de données de référence', () => {
  interface ExpectedMonth {
    phase: MonthPhase;
    level: DashboardLevel;
    planned: number;
    actual: number;
    reserved: number;
    remaining: number;
    status: MonthStatus | null;
    hasFixed: boolean;
    overruns: [name: string, overrunCents: number][];
  }

  const near = (percent: number): MonthStatus => ({ kind: 'nearLimit', tone: 'warn', percent });
  const over = (percent: number): MonthStatus => ({ kind: 'over', tone: 'over', percent });
  const under = (percent: number): MonthStatus => ({ kind: 'underBudget', tone: 'ok', percent });
  const within = (percent: number): MonthStatus => ({ kind: 'withinBudget', tone: 'ok', percent });

  // `Record` : un jeu de données sans résultat attendu ne compile pas.
  const EXPECTED: Record<DashboardCaseId, ExpectedMonth> = {
    normal: {
      phase: 'current',
      level: 'families',
      planned: 193500,
      actual: 92500,
      reserved: 79000,
      remaining: 22000,
      status: near(89),
      hasFixed: true,
      overruns: [
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    normalElec: {
      phase: 'current',
      level: 'families',
      planned: 191500,
      actual: 105500,
      reserved: 79000,
      remaining: 7000,
      status: near(96),
      hasFixed: true,
      overruns: [
        ['Logement', 5000],
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    unprepared: {
      phase: 'unprepared',
      level: 'categories',
      planned: 0,
      actual: 14860,
      reserved: 0,
      remaining: -14860,
      status: null,
      hasFixed: false,
      overruns: [],
    },
    over: {
      phase: 'current',
      level: 'families',
      planned: 203500,
      actual: 221000,
      reserved: 0,
      remaining: -17500,
      status: over(109),
      hasFixed: true,
      overruns: [
        ['Courses', 16500],
        ['Loisirs', 7700],
        ['Transports', 640],
      ],
    },
    surplus: {
      phase: 'past',
      level: 'families',
      planned: 203500,
      actual: 190200,
      reserved: 0,
      remaining: 13300,
      status: within(93),
      hasFixed: false,
      overruns: [],
    },
    deficit: {
      phase: 'past',
      level: 'families',
      planned: 203500,
      actual: 211800,
      reserved: 0,
      remaining: -8300,
      status: over(104),
      hasFixed: false,
      overruns: [
        ['Courses', 4840],
        ['Loisirs', 3900],
        ['Cadeaux', 1603],
      ],
    },
    future: {
      phase: 'future',
      level: 'families',
      planned: 203500,
      actual: 0,
      reserved: 117637,
      remaining: 85863,
      status: under(58),
      hasFixed: true,
      overruns: [],
    },
    empty: {
      phase: 'current',
      level: 'families',
      planned: 203500,
      actual: 0,
      reserved: 117637,
      remaining: 85863,
      status: under(58),
      hasFixed: true,
      overruns: [],
    },
    savings: {
      phase: 'current',
      level: 'families',
      planned: 203500,
      actual: 187500,
      reserved: 0,
      remaining: 16000,
      status: near(92),
      hasFixed: false,
      overruns: [
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    many: {
      phase: 'current',
      level: 'families',
      planned: 242500,
      actual: 215620,
      reserved: 0,
      remaining: 26880,
      status: near(89),
      hasFixed: false,
      overruns: [
        ['Courses', 4500],
        ['Restaurants', 1480],
        ['Loisirs', 1200],
      ],
    },
    extremeLeft: {
      phase: 'current',
      level: 'categories',
      planned: 12000000,
      actual: 2000001,
      reserved: 0,
      remaining: 9999999,
      status: under(17),
      hasFixed: false,
      overruns: [],
    },
    extremeOver: {
      phase: 'current',
      level: 'families',
      planned: 203500,
      actual: 1438067,
      reserved: 0,
      remaining: -1234567,
      status: over(707),
      hasFixed: false,
      overruns: [
        ['Logement', 1250567],
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    pastMixed: {
      phase: 'past',
      level: 'families',
      planned: 193500,
      actual: 171500,
      reserved: 0,
      remaining: 22000,
      status: within(89),
      hasFixed: true,
      overruns: [
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    emptyCurrentPart: {
      phase: 'current',
      level: 'families',
      planned: 163500,
      actual: 78537,
      reserved: 79000,
      remaining: 5963,
      status: near(96),
      hasFixed: true,
      overruns: [
        ['Courses', 4500],
        ['Loisirs', 1200],
      ],
    },
    case12: {
      phase: 'current',
      level: 'categories',
      planned: 140000,
      actual: 113000,
      reserved: 8000,
      remaining: 19000,
      status: near(86),
      hasFixed: true,
      overruns: [['Sorties', 1000]],
    },
    case12end: {
      phase: 'current',
      level: 'categories',
      planned: 140000,
      actual: 132500,
      reserved: 2000,
      remaining: 5500,
      status: near(96),
      hasFixed: true,
      overruns: [['Sorties', 1000]],
    },
  };
  const CASE_IDS = Object.keys(DASHBOARD_CASES) as DashboardCaseId[];

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const load = (testCase: DashboardCase): DashboardCaseServices => {
    // Date figée avant l'injection : MonthContextService la lit une seule fois, à sa construction.
    vi.setSystemTime(systemDateOf(testCase));
    const services: DashboardCaseServices = {
      category: TestBed.inject(CategoryService),
      transaction: TestBed.inject(TransactionService),
      budget: TestBed.inject(BudgetService),
      monthContext: TestBed.inject(MonthContextService),
    };
    loadDashboardCase(services, testCase);
    return services;
  };

  const viewOf = ({ category, budget, monthContext }: DashboardCaseServices): ExpectedMonth => {
    const summary = budget.monthSummary();
    const opened = budget.isMonthOpened(summary.monthKey);
    const phase = getMonthPhase(summary.monthKey, monthContext.systemMonthKey, opened);
    const level = getDashboardLevel(summary.families);
    const names = { families: category.families(), categories: category.categories() };
    const lines = buildExpenseLines(summary, level, names, opened);
    return {
      phase,
      level,
      planned: summary.expensePlannedCents,
      actual: summary.expenseActualCents,
      reserved: summary.reservedFixedCents,
      remaining: summary.remainingToSpendCents,
      status: getMonthStatus(
        summary.expenseActualCents + summary.reservedFixedCents,
        summary.expensePlannedCents,
        phase,
      ),
      hasFixed: hasFixedExpenses(summary.families),
      overruns: getOverruns(lines, 'fr').map(({ name, overrunCents }) => [name, overrunCents]),
    };
  };

  it('couvre les 16 cas', () => {
    expect(CASE_IDS).toHaveLength(16);
  });

  it.each(CASE_IDS)('%s : donne les résultats attendus de l’en-tête', (id) => {
    expect(viewOf(load(DASHBOARD_CASES[id]))).toEqual(EXPECTED[id]);
  });

  it.each(CASE_IDS)('%s : ne contient que ses propres lignes de budget et transactions', (id) => {
    const testCase: DashboardCase = DASHBOARD_CASES[id];
    const { budget, transaction } = load(testCase);
    const figures = [
      ...testCase.families
        .flatMap(({ categories }) => categories)
        .map(([, , planned, actual], index) => ({
          categoryId: `case-cat-${index + 1}`,
          planned,
          actual,
        })),
      {
        categoryId: 'case-cat-saving',
        planned: testCase.saving.plannedCents,
        actual: testCase.saving.actualCents,
      },
    ];

    expect(
      budget.lines().map((item) => [item.monthKey, item.categoryId, item.plannedAmountCents]),
    ).toEqual(
      figures
        .filter(({ planned }) => planned > 0)
        .map(({ categoryId, planned }) => [testCase.monthKey, categoryId, planned]),
    );
    expect(budget.lines().every((item) => item.sourceRuleId === undefined)).toBe(true);
    expect(
      transaction.transactions().map((item) => [item.monthKey, item.categoryId, item.amountCents]),
    ).toEqual(
      figures
        .filter(({ actual }) => actual > 0)
        .map(({ categoryId, actual }) => [testCase.monthKey, categoryId, actual]),
    );
  });

  it.each(CASE_IDS)('%s : expose l’épargne prévue et réelle du cas', (id) => {
    const { saving } = DASHBOARD_CASES[id];
    const summary = load(DASHBOARD_CASES[id]).budget.monthSummary();

    expect(summary.savingPlannedCents).toBe(saving.plannedCents);
    expect(summary.savingActualCents).toBe(saving.actualCents);
  });

  it('dépenses prévues à 0 dans un mois préparé : ni statut ni pourcentage, tout le réel dépasse', () => {
    const view = viewOf(
      load({
        monthKey: '2026-12',
        prepared: true,
        saving: { plannedCents: 0, actualCents: 0 },
        families: [{ name: 'Courses', categories: [['Courses', 'everyday', 0, 5000]] }],
      }),
    );

    expect(view.status).toBeNull();
    expect(view.remaining).toBe(-5000);
    expect(view.overruns).toEqual([['Courses', 5000]]);
  });
});
