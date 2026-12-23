import { describe, expect, it } from 'vitest';
import { Category, Family, FamilyType } from '../../models/category';
import {
  BudgetCategorySummary,
  BudgetFamilySummary,
  BudgetMonthSummary,
} from '../../models/budget-summary';
import {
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

describe('ancre d’une ligne', () => {
  it('distingue les familles et les catégories', () => {
    expect(dashboardLineAnchorId('families', 'fam-1')).toBe('dashboard-family-fam-1');
    expect(dashboardLineAnchorId('categories', 'cat-1')).toBe('dashboard-category-cat-1');
  });
});
