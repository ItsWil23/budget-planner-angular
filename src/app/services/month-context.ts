import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MonthContextService {
  // Limite assumée : la date système est lue une seule fois et reste figée jusqu'au rechargement de l'application
  // (roadmap, lot 7). Mois et jour viennent du même instant : ils ne peuvent pas se contredire à minuit.
  private readonly startedAt = new Date();
  readonly systemMonthKey = this.toMonthKey(this.startedAt);
  /** Jour du mois système, à partir de 1. */
  readonly systemDay = this.startedAt.getDate();
  /** Nombre de jours du mois système. */
  readonly systemMonthDayCount = new Date(
    this.startedAt.getFullYear(),
    this.startedAt.getMonth() + 1,
    0,
  ).getDate();
  readonly nextSystemMonthKey = this.shiftMonthKey(this.systemMonthKey, 1);
  private readonly _monthKey = signal<string>(this.systemMonthKey);
  readonly monthKey = this._monthKey.asReadonly();
  readonly isCurrentMonth = computed(() => this._monthKey() === this.systemMonthKey);

  private validateMonthKey(monthKey: string): void {
    const regex = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (!regex.test(monthKey)) {
      throw new Error('Invalid month key format');
    }
  }

  private toMonthKey(date: Date): string {
    const year = date.getFullYear().toString();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  setMonth(monthKey: string): void {
    this.validateMonthKey(monthKey);
    this._monthKey.set(monthKey);
  }

  shiftMonth(delta: number): void {
    this.setMonth(this.shiftMonthKey(this._monthKey(), delta));
  }

  private shiftMonthKey(monthKey: string, delta: number): string {
    const [year, month] = monthKey.split('-').map(Number);
    const monthIndex = year * 12 + (month - 1) + delta;
    const shiftedYear = Math.floor(monthIndex / 12);
    const shiftedMonth = (monthIndex % 12) + 1;
    return `${String(shiftedYear).padStart(4, '0')}-${String(shiftedMonth).padStart(2, '0')}`;
  }

  resetToCurrentMonth(): void {
    this._monthKey.set(this.systemMonthKey);
  }
}
