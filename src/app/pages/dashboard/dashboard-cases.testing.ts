import { CategoryRegularity } from '../../models/category';
import { BudgetService } from '../../services/budget';
import { CategoryService } from '../../services/category';
import { MonthContextService } from '../../services/month-context';
import { TransactionService } from '../../services/transaction';

// Données de test partagées par les widgets du Dashboard, jamais importées par l'application. Transcription de
// TASK-044-jeux-de-donnees.md : montants en centimes, réel égal au total du mois de la catégorie.

/** Nom, régularité, prévu (0 : aucun prévu), réel. */
export type CaseCategory = readonly [
  name: string,
  regularity: CategoryRegularity,
  plannedCents: number,
  actualCents: number,
];

export interface DashboardCase {
  readonly monthKey: string;
  readonly prepared: boolean;
  /** Jour système en décembre 2026 ; absent quand le cas n'en dépend pas. */
  readonly systemDay?: number;
  readonly saving: { readonly plannedCents: number; readonly actualCents: number };
  /** Familles de dépense seulement. */
  readonly families: readonly {
    readonly name: string;
    readonly categories: readonly CaseCategory[];
  }[];
}

export interface DashboardCaseServices {
  readonly category: CategoryService;
  readonly transaction: TransactionService;
  readonly budget: BudgetService;
  readonly monthContext: MonthContextService;
}

export const DASHBOARD_CASES = {
  // Mois courant, familles mixtes, loyer à venir
  normal: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 12,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 0],
          ['Ameublement', 'everyday', 10000, 0],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 44000],
          ['Hygiène et maison', 'everyday', 4000, 2500],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 8640],
          ['VTC et taxis', 'everyday', 9360, 1000],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 2999],
          ['Forfait mobile', 'fixed', 1999, 1999],
          ['Streaming', 'fixed', 1199, 1199],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 12400],
          ['Salle de sport', 'fixed', 3800, 3800],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 4990],
          ['Noël', 'occasional', 12000, 8973],
        ],
      },
    ],
  },
  // Électricité payée plus cher que prévu, loyer à venir
  normalElec: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 12,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 0],
          ['Électricité', 'fixed', 8000, 13000],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 44000],
          ['Hygiène et maison', 'everyday', 4000, 2500],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 8640],
          ['VTC et taxis', 'everyday', 9360, 1000],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 2999],
          ['Forfait mobile', 'fixed', 1999, 1999],
          ['Streaming', 'fixed', 1199, 1199],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 12400],
          ['Salle de sport', 'fixed', 3800, 3800],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 4990],
          ['Noël', 'occasional', 12000, 8973],
        ],
      },
    ],
  },
  // Mois non préparé avec du réel
  unprepared: {
    monthKey: '2026-12',
    prepared: false,
    saving: { plannedCents: 0, actualCents: 0 },
    families: [
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 0, 3820]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 0, 8640]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 0, 2400]],
      },
    ],
  },
  // Dépassement global, charges fixes toutes payées
  over: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 19,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 85000, 85000],
          ['Électricité', 'fixed', 6000, 6000],
          ['Assurance habitation', 'fixed', 4000, 4000],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 54000],
          ['Hygiène et maison', 'everyday', 4000, 4500],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 8640],
          ['VTC et taxis', 'everyday', 9360, 10000],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 2999],
          ['Forfait mobile', 'fixed', 1999, 1999],
          ['Streaming', 'fixed', 1199, 1199],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 17700],
          ['Salle de sport', 'fixed', 3800, 3800],
          ['Livres', 'occasional', 1200, 1200],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 4000],
          ['Pharmacie', 'everyday', 2000, 2000],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 4990],
          ['Noël', 'occasional', 12000, 8973],
        ],
      },
    ],
  },
  // Mois passé en excédent, sans charge fixe
  surplus: {
    monthKey: '2026-11',
    prepared: true,
    saving: { plannedCents: 40000, actualCents: 40000 },
    families: [
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 95000, 95000]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 42000, 40120]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 18000, 18000]],
      },
      {
        name: 'Abonnements',
        categories: [['Abonnements', 'everyday', 7500, 6197]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 15000, 11850]],
      },
      {
        name: 'Santé',
        categories: [['Santé', 'everyday', 6000, 4500]],
      },
      {
        name: 'Cadeaux',
        categories: [['Cadeaux', 'everyday', 20000, 14533]],
      },
    ],
  },
  // Mois passé en déficit, sans charge fixe
  deficit: {
    monthKey: '2026-10',
    prepared: true,
    saving: { plannedCents: 40000, actualCents: 40000 },
    families: [
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 95000, 95000]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 42000, 46840]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 18000, 17260]],
      },
      {
        name: 'Abonnements',
        categories: [['Abonnements', 'everyday', 7500, 6197]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 15000, 18900]],
      },
      {
        name: 'Santé',
        categories: [['Santé', 'everyday', 6000, 6000]],
      },
      {
        name: 'Cadeaux',
        categories: [['Cadeaux', 'everyday', 20000, 21603]],
      },
    ],
  },
  // Mois futur
  future: {
    monthKey: '2027-01',
    prepared: true,
    saving: { plannedCents: 40000, actualCents: 0 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 85000, 0],
          ['Électricité', 'fixed', 6000, 0],
          ['Assurance habitation', 'fixed', 4000, 0],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 0],
          ['Hygiène et maison', 'everyday', 4000, 0],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 0],
          ['VTC et taxis', 'everyday', 9360, 0],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 0],
          ['Forfait mobile', 'fixed', 1999, 0],
          ['Streaming', 'fixed', 1199, 0],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 0],
          ['Salle de sport', 'fixed', 3800, 0],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 0],
          ['Noël', 'occasional', 12000, 0],
        ],
      },
    ],
  },
  // Mois préparé sans transaction
  empty: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 2,
    saving: { plannedCents: 40000, actualCents: 0 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 85000, 0],
          ['Électricité', 'fixed', 6000, 0],
          ['Assurance habitation', 'fixed', 4000, 0],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 0],
          ['Hygiène et maison', 'everyday', 4000, 0],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 0],
          ['VTC et taxis', 'everyday', 9360, 0],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 0],
          ['Forfait mobile', 'fixed', 1999, 0],
          ['Streaming', 'fixed', 1199, 0],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 0],
          ['Salle de sport', 'fixed', 3800, 0],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 0],
          ['Noël', 'occasional', 12000, 0],
        ],
      },
    ],
  },
  // Épargne au-dessus du prévu, sans charge fixe
  savings: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 19,
    saving: { plannedCents: 40000, actualCents: 45000 },
    families: [
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 95000, 95000]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 42000, 46500]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 18000, 9640]],
      },
      {
        name: 'Abonnements',
        categories: [['Abonnements', 'everyday', 7500, 6197]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 15000, 16200]],
      },
      {
        name: 'Santé',
        categories: [['Santé', 'everyday', 6000, 0]],
      },
      {
        name: 'Cadeaux',
        categories: [['Cadeaux', 'everyday', 20000, 13963]],
      },
    ],
  },
  // 12 familles, sans charge fixe
  many: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 19,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 95000, 95000]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 42000, 46500]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 18000, 9640]],
      },
      {
        name: 'Abonnements',
        categories: [['Abonnements', 'everyday', 7500, 6197]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 15000, 16200]],
      },
      {
        name: 'Santé',
        categories: [['Santé', 'everyday', 6000, 0]],
      },
      {
        name: 'Cadeaux',
        categories: [['Cadeaux', 'everyday', 20000, 13963]],
      },
      {
        name: 'Entretien de la maison et du jardin',
        categories: [['Entretien de la maison et du jardin', 'everyday', 8000, 6250]],
      },
      {
        name: 'Restaurants',
        categories: [['Restaurants', 'everyday', 12000, 13480]],
      },
      {
        name: 'Vêtements',
        categories: [['Vêtements', 'everyday', 10000, 4500]],
      },
      {
        name: 'Animaux',
        categories: [['Animaux', 'everyday', 5000, 3890]],
      },
      {
        name: 'Éducation',
        categories: [['Éducation', 'everyday', 4000, 0]],
      },
    ],
  },
  // Montant long positif
  extremeLeft: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 19,
    saving: { plannedCents: 1000000, actualCents: 1000000 },
    families: [
      {
        name: 'Travaux',
        categories: [['Travaux', 'everyday', 10000000, 1500000]],
      },
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 1200000, 300000]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 800000, 200001]],
      },
    ],
  },
  // Montant long négatif
  extremeOver: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 19,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [['Logement', 'everyday', 95000, 1345567]],
      },
      {
        name: 'Courses',
        categories: [['Courses', 'everyday', 42000, 46500]],
      },
      {
        name: 'Transports',
        categories: [['Transports', 'everyday', 18000, 9640]],
      },
      {
        name: 'Abonnements',
        categories: [['Abonnements', 'everyday', 7500, 6197]],
      },
      {
        name: 'Loisirs',
        categories: [['Loisirs', 'everyday', 15000, 16200]],
      },
      {
        name: 'Santé',
        categories: [['Santé', 'everyday', 6000, 0]],
      },
      {
        name: 'Cadeaux',
        categories: [['Cadeaux', 'everyday', 20000, 13963]],
      },
    ],
  },
  // Mois passé, familles mixtes
  pastMixed: {
    monthKey: '2026-11',
    prepared: true,
    saving: { plannedCents: 40000, actualCents: 40000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 75000],
          ['Ameublement', 'everyday', 10000, 4000],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 44000],
          ['Hygiène et maison', 'everyday', 4000, 2500],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 8640],
          ['VTC et taxis', 'everyday', 9360, 1000],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 2999],
          ['Forfait mobile', 'fixed', 1999, 1999],
          ['Streaming', 'fixed', 1199, 1199],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 12400],
          ['Salle de sport', 'fixed', 3800, 3800],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
      {
        name: 'Cadeaux',
        categories: [
          ['Anniversaires', 'occasional', 8000, 4990],
          ['Noël', 'occasional', 12000, 8973],
        ],
      },
    ],
  },
  // Famille mixte dont la part non fixe est vide
  emptyCurrentPart: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 12,
    saving: { plannedCents: 40000, actualCents: 20000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 0],
          ['Ameublement', 'everyday', 0, 0],
        ],
      },
      {
        name: 'Courses',
        categories: [
          ['Alimentation', 'everyday', 38000, 44000],
          ['Hygiène et maison', 'everyday', 4000, 2500],
        ],
      },
      {
        name: 'Transports',
        categories: [
          ['Pass Navigo', 'fixed', 8640, 8640],
          ['VTC et taxis', 'everyday', 9360, 1000],
        ],
      },
      {
        name: 'Abonnements',
        categories: [
          ['Box internet', 'fixed', 2999, 2999],
          ['Forfait mobile', 'fixed', 1999, 1999],
          ['Streaming', 'fixed', 1199, 1199],
          ['Applis et jeux', 'occasional', 1303, 0],
        ],
      },
      {
        name: 'Loisirs',
        categories: [
          ['Sorties', 'everyday', 10000, 12400],
          ['Salle de sport', 'fixed', 3800, 3800],
          ['Livres', 'occasional', 1200, 0],
        ],
      },
      {
        name: 'Santé',
        categories: [
          ['Mutuelle', 'fixed', 4000, 0],
          ['Pharmacie', 'everyday', 2000, 0],
        ],
      },
    ],
  },
  // Mode catégories, mois courant
  case12: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 12,
    saving: { plannedCents: 30000, actualCents: 0 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 75000],
          ['Électricité', 'fixed', 8000, 0],
        ],
      },
      {
        name: 'Vie courante',
        categories: [
          ['Courses', 'everyday', 35000, 21000],
          ['Carburant', 'everyday', 12000, 6000],
        ],
      },
      {
        name: 'Loisirs et abonnements',
        categories: [
          ['Netflix', 'fixed', 1500, 1500],
          ['Sorties', 'everyday', 8500, 9500],
        ],
      },
    ],
  },
  // Mode catégories, dernier jour du mois
  case12end: {
    monthKey: '2026-12',
    prepared: true,
    systemDay: 31,
    saving: { plannedCents: 30000, actualCents: 30000 },
    families: [
      {
        name: 'Logement',
        categories: [
          ['Loyer', 'fixed', 75000, 75000],
          ['Électricité', 'fixed', 8000, 6000],
        ],
      },
      {
        name: 'Vie courante',
        categories: [
          ['Courses', 'everyday', 35000, 32000],
          ['Carburant', 'everyday', 12000, 8500],
        ],
      },
      {
        name: 'Loisirs et abonnements',
        categories: [
          ['Netflix', 'fixed', 1500, 1500],
          ['Sorties', 'everyday', 8500, 9500],
        ],
      },
    ],
  },
} as const satisfies Record<string, DashboardCase>;

export type DashboardCaseId = keyof typeof DASHBOARD_CASES;

const DEFAULT_SYSTEM_DAY = 12;

/** Date système du cas, à simuler avant la première injection de `MonthContextService`. */
export function systemDateOf(testCase: DashboardCase): Date {
  return new Date(2026, 11, testCase.systemDay ?? DEFAULT_SYSTEM_DAY);
}

/**
 * Remplace les données fictives par celles du cas et affiche son mois. Identifiants dans l'ordre du cas, à partir de 1 :
 * `case-fam-N` et `case-cat-N` (numérotation continue), épargne en `case-fam-saving` / `case-cat-saving`. Ils diffèrent
 * de ceux des mocks : une règle récurrente fictive ne peut pas ajouter de prévu à la préparation du mois.
 */
export function loadDashboardCase(services: DashboardCaseServices, testCase: DashboardCase): void {
  const { category, transaction, budget, monthContext } = services;
  const { monthKey, prepared, saving, families } = testCase;

  for (const { id } of transaction.transactions()) transaction.remove(id);
  for (const { id } of category.families()) category.deleteFamily(id);

  if (prepared) budget.openMonth(monthKey);
  monthContext.setMonth(monthKey);

  const addCategory = (
    familyId: string,
    categoryId: string,
    [name, regularity, plannedCents, actualCents]: CaseCategory,
  ): void => {
    category.addCategory({ id: categoryId, name, familyId, icon: '', regularity });
    if (plannedCents > 0) budget.setPlannedAmount(monthKey, categoryId, plannedCents);
    if (actualCents > 0) {
      const date = `${monthKey}-01`;
      transaction.add({ label: name, familyId, categoryId, date, amountCents: actualCents });
    }
  };

  let categoryCount = 0;
  families.forEach(({ name, categories }, index) => {
    const familyId = `case-fam-${index + 1}`;
    category.addFamily({ id: familyId, name, type: 'expense', color: '' });
    for (const figures of categories) {
      categoryCount += 1;
      addCategory(familyId, `case-cat-${categoryCount}`, figures);
    }
  });

  category.addFamily({ id: 'case-fam-saving', name: 'Épargne', type: 'saving', color: '' });
  addCategory('case-fam-saving', 'case-cat-saving', [
    'Livret',
    'everyday',
    saving.plannedCents,
    saving.actualCents,
  ]);
}
