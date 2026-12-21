export interface RecurringRule {
  id: string;
  seriesId: string;
  label: string;
  familyId: string;
  subcategoryId: string;
  amountCents: number;
  dayOfMonth?: number;
  startMonth: string;
  endMonth?: string;
  active: boolean;
}

export type RecurringRuleInput = Pick<
  RecurringRule,
  'label' | 'familyId' | 'subcategoryId' | 'amountCents' | 'dayOfMonth' | 'endMonth'
>;

export type RecurringRulePatch = Partial<
  Pick<
    RecurringRule,
    'label' | 'familyId' | 'subcategoryId' | 'amountCents' | 'dayOfMonth' | 'active'
  >
> & { endMonth?: string | undefined };

export interface RecurringRuleVersionChange {
  readonly sourceVersionId: string;
  readonly closedVersion: RecurringRule | null;
  readonly nextVersion: RecurringRule;
}
