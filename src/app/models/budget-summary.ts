import { BudgetLineStatus } from './budget-status';
import { FamilyType } from './category';

export interface BudgetSubcategorySummary {
  familyId: string;
  subcategoryId: string;
  familyType: FamilyType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
}

export interface BudgetFamilySummary {
  familyId: string;
  familyType: FamilyType;
  plannedAmountCents: number;
  actualAmountCents: number;
  varianceCents: number;
  consumptionRate: number | undefined;
  status: BudgetLineStatus | undefined;
  subcategories: BudgetSubcategorySummary[];
}

export interface BudgetMonthSummary {
  monthKey: string;
  families: BudgetFamilySummary[];
  incomePlannedCents: number;
  /** Somme des lignes des familles de type `expense` uniquement : l'épargne n'y entre pas. */
  expensePlannedCents: number;
  /** Somme des lignes des familles de type `saving` du mois. */
  savingPlannedCents: number;
  unallocatedCents: number;
  openingBalanceCents: number;
  actualClosingBalanceCents: number;
  /** `null` si le résultat sort de la plage entière sûre. */
  budgetedClosingBalanceCents: number | null;
}
