import { BudgetLineStatus } from './budget-status';
import { FamilyType } from './category';

export interface BudgetCategorySummary {
  familyId: string;
  categoryId: string;
  familyType: FamilyType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
  /** Reste dû d'une charge fixe d'un mois non passé ; `0` sinon, et toujours hors dépenses. */
  reservedFixedCents: number;
  /** Régularité effective `fixed` dans une famille de dépense. */
  isFixed: boolean;
}

export interface BudgetFamilySummary {
  familyId: string;
  familyType: FamilyType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
  categories: BudgetCategorySummary[];
  /** Somme des réserves des catégories, jamais recalculée depuis les totaux de la famille. */
  reservedFixedCents: number;
  /** Prévu et réel de la famille, moins la part de ses catégories fixes. */
  nonFixedPlannedCents: number;
  nonFixedActualCents: number;
  /** Famille de dépense ayant au moins une catégorie, toutes fixes. */
  isFullyFixed: boolean;
}

export interface BudgetMonthSummary {
  monthKey: string;
  families: BudgetFamilySummary[];
  incomePlannedCents: number;
  /** Somme des lignes des familles de type `expense` uniquement : l'épargne n'y entre pas. */
  expensePlannedCents: number;
  /** Somme des lignes des familles de type `saving` du mois. */
  savingPlannedCents: number;
  /** Transactions du mois de type `expense`. */
  expenseActualCents: number;
  /** Transactions du mois de type `saving`. */
  savingActualCents: number;
  /** Somme réservée aux charges fixes du mois. */
  reservedFixedCents: number;
  /** Prévu des dépenses, moins le réservé, moins le réel ; peut être négatif. */
  remainingToSpendCents: number;
  unallocatedCents: number;
  openingBalanceCents: number;
  actualClosingBalanceCents: number;
  /** `null` si le résultat sort de la plage entière sûre. */
  budgetedClosingBalanceCents: number | null;
}
