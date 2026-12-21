export interface BudgetLine {
  id: string;
  monthKey: string;
  familyId: string;
  subcategoryId: string;
  plannedAmountCents: number;
  sourceRuleId?: string;
}
