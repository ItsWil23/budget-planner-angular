import { Component, computed, input } from '@angular/core';

export type PlanActualTone = 'ok' | 'warn' | 'over' | 'neutral';

export interface PlanActualAmounts {
  plannedCents: number;
  actualCents: number;
  reservedCents?: number;
}

// Pourcentages de l'échelle, de 0 à 100, non arrondis.
export interface PlanActualGeometry {
  actualPercent: number;
  reservedPercent: number;
  plannedPercent: number;
}

function assertAmount(value: number, name: string): void {
  if (!Number.isInteger(value)) {
    throw new Error(`${name} must be an integer`);
  }
  if (value < 0) {
    throw new Error(`${name} must be greater than or equal to 0`);
  }
}

// null quand rien n'est prévu : « Hors budget » et « Non prévu » n'ont pas de barre (DESIGN_SYSTEM § 2.1).
export function getPlanActualGeometry({
  plannedCents,
  actualCents,
  reservedCents = 0,
}: PlanActualAmounts): PlanActualGeometry | null {
  assertAmount(plannedCents, 'plannedCents');
  assertAmount(actualCents, 'actualCents');
  assertAmount(reservedCents, 'reservedCents');

  if (plannedCents === 0) {
    return null;
  }

  // En dépassement, l'échelle s'étend jusqu'à l'engagé et le trait du prévu recule.
  const scaleCents = Math.max(actualCents + reservedCents, plannedCents);

  return {
    actualPercent: (actualCents * 100) / scaleCents,
    reservedPercent: (reservedCents * 100) / scaleCents,
    plannedPercent: (plannedCents * 100) / scaleCents,
  };
}

// Affichage pur : le ton est fourni par l'appelant, les montants sont écrits en texte à côté de la barre.
@Component({
  selector: 'app-plan-actual-bar',
  templateUrl: './plan-actual-bar.html',
  styleUrl: './plan-actual-bar.scss',
  host: {
    // Sans barre, l'hôte ne doit pas créer d'espace dans un parent en gap.
    '[style.display]': "geometry() ? null : 'none'",
  },
})
export class PlanActualBar {
  readonly plannedCents = input.required<number>();
  readonly actualCents = input.required<number>();
  readonly reservedCents = input(0);
  readonly tone = input.required<PlanActualTone>();
  readonly ariaLabel = input<string>();

  protected readonly geometry = computed(() =>
    getPlanActualGeometry({
      plannedCents: this.plannedCents(),
      actualCents: this.actualCents(),
      reservedCents: this.reservedCents(),
    }),
  );
}
