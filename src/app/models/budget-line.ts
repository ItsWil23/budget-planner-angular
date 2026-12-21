export interface BudgetLine {
  id: string;
  monthKey: string;
  familyId: string;
  categoryId: string;
  plannedAmountCents: number;
  sourceRuleId?: string;
}
