import { BudgetLineStatus } from './budget-status';
import { CategoryType } from './category';

export interface BudgetSubcategorySummary {
  categoryId: string;
  subcategoryId: string;
  categoryType: CategoryType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
}

export interface BudgetCategorySummary {
  categoryId: string;
  categoryType: CategoryType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
  subcategories: BudgetSubcategorySummary[];
}

export interface BudgetMonthSummary {
  monthKey: string;
  categories: BudgetCategorySummary[];
  incomePlannedCents: number;
  /** Somme des lignes des catégories de type `expense` uniquement : l'épargne n'y entre pas. */
  expensePlannedCents: number;
  /** Somme des lignes des catégories de type `saving` du mois. */
  savingPlannedCents: number;
  unallocatedCents: number;
  openingBalanceCents: number;
  actualClosingBalanceCents: number;
  /** `null` si le résultat sort de la plage entière sûre. */
  budgetedClosingBalanceCents: number | null;
}
