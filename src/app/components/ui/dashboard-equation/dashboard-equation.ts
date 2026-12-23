import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { UserSettings } from '../../../models/user-settings';
import { MoneyPipe } from '../money-pipe/money-pipe';

export type DashboardResultLabel = 'left' | 'over' | 'unspent';

/** Équation du mois en colonne de tableur (DESIGN_SYSTEM § 2.1). Affichage pur. */
@Component({
  selector: 'app-dashboard-equation',
  imports: [MoneyPipe, TranslocoPipe],
  templateUrl: './dashboard-equation.html',
  styleUrl: './dashboard-equation.scss',
})
export class DashboardEquation {
  readonly plannedCents = input.required<number>();
  readonly actualCents = input.required<number>();
  /** `null` : la ligne n'existe pas. `0` s'affiche. */
  readonly reservedCents = input.required<number | null>();
  readonly resultCents = input.required<number>();
  readonly resultLabel = input.required<DashboardResultLabel>();
  readonly settings = input.required<UserSettings>();

  // Le libellé (« Dépassement ») porte le signe.
  protected readonly absoluteResultCents = computed(() => Math.abs(this.resultCents()));
}
