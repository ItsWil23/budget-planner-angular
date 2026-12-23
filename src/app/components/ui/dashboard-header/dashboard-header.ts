import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  buildExpenseLines,
  getDashboardLevel,
  getMonthStatus,
  getMonthTiming,
  getOverruns,
  hasFixedExpenses,
} from '../../../pages/dashboard/dashboard-view';
import { BudgetService } from '../../../services/budget';
import { CategoryService } from '../../../services/category';
import { MonthContextService } from '../../../services/month-context';
import { SettingsService } from '../../../services/settings';
import { TransactionService } from '../../../services/transaction';
import { DashboardEquation, DashboardResultLabel } from '../dashboard-equation/dashboard-equation';
import { DashboardOverruns } from '../dashboard-overruns/dashboard-overruns';
import { DashboardUnprepared } from '../dashboard-unprepared/dashboard-unprepared';
import { MoneyPipe } from '../money-pipe/money-pipe';
import { PlanActualBar } from '../plan-actual-bar/plan-actual-bar';

/** En-tête du Dashboard : synthèse du mois affiché. Autonome, sans connaissance de sa position dans la page. */
@Component({
  selector: 'app-dashboard-header',
  imports: [
    DashboardEquation,
    DashboardOverruns,
    DashboardUnprepared,
    MoneyPipe,
    PlanActualBar,
    TranslocoPipe,
  ],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.scss',
})
export class DashboardHeader {
  private readonly budgetService = inject(BudgetService);
  private readonly categoryService = inject(CategoryService);
  private readonly transactionService = inject(TransactionService);
  private readonly transloco = inject(TranslocoService);
  protected readonly monthContext = inject(MonthContextService);
  protected readonly settings = inject(SettingsService).settings;

  protected readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  protected readonly summary = this.budgetService.monthSummary;
  protected readonly opened = computed(() =>
    this.budgetService.isMonthOpened(this.summary().monthKey),
  );
  protected readonly timing = computed(() =>
    getMonthTiming(this.summary().monthKey, this.monthContext.systemMonthKey),
  );

  private readonly countsFixedExpenses = computed(
    () => this.timing() !== 'past' && hasFixedExpenses(this.summary().families),
  );
  protected readonly reservedCents = computed(() =>
    this.countsFixedExpenses() ? this.summary().reservedFixedCents : null,
  );
  protected readonly resultLabel = computed<DashboardResultLabel>(() => {
    if (this.summary().remainingToSpendCents < 0) return 'over';
    return this.timing() === 'past' ? 'unspent' : 'left';
  });

  protected readonly status = computed(() => {
    const { expenseActualCents, reservedFixedCents, expensePlannedCents } = this.summary();
    return getMonthStatus(
      expenseActualCents + reservedFixedCents,
      expensePlannedCents,
      this.timing(),
    );
  });
  protected readonly percentKey = computed(() =>
    this.countsFixedExpenses()
      ? 'dashboard.header.percent.committed'
      : 'dashboard.header.percent.ofPlan',
  );

  protected readonly level = computed(() => getDashboardLevel(this.summary().families));
  protected readonly overruns = computed(() => {
    const names = {
      families: this.categoryService.families(),
      categories: this.categoryService.categories(),
    };
    const lines = buildExpenseLines(this.summary(), this.level(), names, this.opened());
    return getOverruns(lines, this.lang());
  });

  protected readonly showSavings = computed(
    () => this.summary().savingPlannedCents > 0 || this.summary().savingActualCents > 0,
  );
  /** Épargne au-delà de l'objectif ; `null` tant qu'il n'est pas atteint, ou sans objectif. */
  protected readonly savingsExtraCents = computed(() => {
    const { savingPlannedCents, savingActualCents } = this.summary();
    return savingPlannedCents > 0 && savingActualCents >= savingPlannedCents
      ? savingActualCents - savingPlannedCents
      : null;
  });

  // Un mois futur n'a pas encore de trésorerie à montrer.
  protected readonly availableCents = computed(() =>
    this.timing() === 'future' ? null : this.summary().actualClosingBalanceCents,
  );

  protected readonly expenseCount = computed(() => {
    const { monthKey } = this.summary();
    return this.transactionService
      .transactions()
      .filter(({ type, monthKey: key }) => type === 'expense' && key === monthKey).length;
  });
  protected readonly monthLabel = computed(() => {
    const [year, month] = this.summary().monthKey.split('-').map(Number);
    const label = new Intl.DateTimeFormat(this.lang(), { month: 'long' }).format(
      new Date(year, month - 1, 1),
    );
    return label.charAt(0).toLocaleUpperCase(this.lang()) + label.slice(1);
  });
}
