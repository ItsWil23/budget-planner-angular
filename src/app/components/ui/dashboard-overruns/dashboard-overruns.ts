import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { UserSettings } from '../../../models/user-settings';
import {
  DashboardLevel,
  DashboardLine,
  MonthTiming,
  dashboardLineAnchorId,
  pluralForm,
} from '../../../pages/dashboard/dashboard-view';
import { MoneyPipe } from '../money-pipe/money-pipe';

/** Dérapages du mois en pilules, ou message quand il n'y en a pas. Affichage pur. */
@Component({
  selector: 'app-dashboard-overruns',
  imports: [MoneyPipe, RouterLink, TranslocoPipe],
  templateUrl: './dashboard-overruns.html',
  styleUrl: './dashboard-overruns.scss',
})
export class DashboardOverruns {
  /** Déjà triés. */
  readonly overruns = input.required<readonly DashboardLine[]>();
  readonly level = input.required<DashboardLevel>();
  readonly hasSpending = input.required<boolean>();
  readonly phase = input.required<MonthTiming>();
  readonly lang = input.required<string>();
  readonly settings = input.required<UserSettings>();

  protected readonly titleKey = computed(
    () =>
      `dashboard.header.overruns.${this.level()}.${pluralForm(this.overruns().length, this.lang())}`,
  );
  protected readonly noSpendKey = computed(() =>
    this.phase() === 'current'
      ? 'dashboard.header.noSpend.soFar'
      : 'dashboard.header.noSpend.month',
  );

  protected anchorOf(line: DashboardLine): string {
    return dashboardLineAnchorId(this.level(), line.id);
  }
}
