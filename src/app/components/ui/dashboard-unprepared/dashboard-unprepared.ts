import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { UserSettings } from '../../../models/user-settings';
import { MonthTiming, pluralForm } from '../../../pages/dashboard/dashboard-view';
import { MoneyPipe } from '../money-pipe/money-pipe';

/** Invitation à préparer le mois affiché. Affichage pur. */
@Component({
  selector: 'app-dashboard-unprepared',
  imports: [MoneyPipe, RouterLink, TranslocoPipe],
  templateUrl: './dashboard-unprepared.html',
  styleUrl: './dashboard-unprepared.scss',
})
export class DashboardUnprepared {
  readonly monthLabel = input.required<string>();
  readonly timing = input.required<MonthTiming>();
  readonly day = input.required<number>();
  readonly dayCount = input.required<number>();
  readonly spentCents = input.required<number>();
  readonly transactionCount = input.required<number>();
  /** `null` pour un mois futur : pas de disponible réel. */
  readonly availableCents = input.required<number | null>();
  readonly lang = input.required<string>();
  readonly settings = input.required<UserSettings>();

  protected readonly transactionsKey = computed(
    () =>
      `dashboard.header.unprepared.transactions.${pluralForm(this.transactionCount(), this.lang())}`,
  );
}
