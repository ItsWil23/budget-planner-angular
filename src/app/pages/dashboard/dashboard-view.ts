import { PlanActualTone } from '../../components/ui/plan-actual-bar/plan-actual-bar';
import { getBudgetLineStatus } from '../../models/budget-status';
import {
  BudgetCategorySummary,
  BudgetFamilySummary,
  BudgetMonthSummary,
} from '../../models/budget-summary';
import { Category, Family } from '../../models/category';

// Règles d'affichage partagées par les widgets du Dashboard (DESIGN_SYSTEM § 2.1), sans dépendance à un composant.

export type MonthPhase = 'unprepared' | 'past' | 'current' | 'future';
export type MonthTiming = Exclude<MonthPhase, 'unprepared'>;
export type DashboardLevel = 'families' | 'categories';
export type MonthStatusKind = 'underBudget' | 'nearLimit' | 'planReached' | 'withinBudget' | 'over';

export interface DashboardLine {
  /** Identifiant de la famille ou de la catégorie, selon le niveau affiché. */
  id: string;
  name: string;
  plannedCents: number;
  actualCents: number;
  reservedCents: number;
  /** Engagé : réel + réservé. */
  committedCents: number;
  /** Montant du dérapage ; `0` si la ligne n'est pas en dérapage. */
  overrunCents: number;
}

export interface MonthStatus {
  kind: MonthStatusKind;
  tone: PlanActualTone;
  /** Entier ; ne vaut 100 que si l'engagé est exactement égal au prévu. */
  percent: number;
}

export interface LineNames {
  families: readonly Family[];
  categories: readonly Category[];
}

/** Nombre de familles de dépense à partir duquel le Dashboard affiche les familles. */
const FAMILY_LEVEL_THRESHOLD = 4;

/** Position du mois par rapport au mois système, qu'il soit préparé ou non. */
export function getMonthTiming(monthKey: string, systemMonthKey: string): MonthTiming {
  if (monthKey === systemMonthKey) {
    return 'current';
  }
  return monthKey < systemMonthKey ? 'past' : 'future';
}

export function getMonthPhase(
  monthKey: string,
  systemMonthKey: string,
  opened: boolean,
): MonthPhase {
  return opened ? getMonthTiming(monthKey, systemMonthKey) : 'unprepared';
}

function expenseFamiliesOf(families: readonly BudgetFamilySummary[]): BudgetFamilySummary[] {
  return families.filter((family) => family.familyType === 'expense');
}

export function getDashboardLevel(families: readonly BudgetFamilySummary[]): DashboardLevel {
  const usedFamilies = expenseFamiliesOf(families).filter((family) => family.categories.length > 0);
  return usedFamilies.length < FAMILY_LEVEL_THRESHOLD ? 'categories' : 'families';
}

/** Vrai si une catégorie de dépense est fixe, même sans prévu ce mois-là. */
export function hasFixedExpenses(families: readonly BudgetFamilySummary[]): boolean {
  return families.some((family) => family.categories.some((category) => category.isFixed));
}

function overrunCentsOf(
  plannedCents: number,
  actualCents: number,
  committedCents: number,
  opened: boolean,
): number {
  if (plannedCents > 0) {
    return Math.max(committedCents - plannedCents, 0);
  }
  // « Hors budget » : sans prévu, tout le réel dépasse, sauf si le mois n'est pas encore préparé.
  return opened ? actualCents : 0;
}

function toLine(
  id: string,
  name: string,
  figures: Pick<
    BudgetFamilySummary | BudgetCategorySummary,
    'plannedAmountCents' | 'actualAmountCents' | 'reservedFixedCents'
  >,
  opened: boolean,
): DashboardLine {
  const {
    plannedAmountCents: plannedCents,
    actualAmountCents: actualCents,
    reservedFixedCents: reservedCents,
  } = figures;
  const committedCents = actualCents + reservedCents;
  return {
    id,
    name,
    plannedCents,
    actualCents,
    reservedCents,
    committedCents,
    overrunCents: overrunCentsOf(plannedCents, actualCents, committedCents, opened),
  };
}

/** Lignes de dépense au niveau affiché, dans l'ordre des familles puis des catégories. */
export function buildExpenseLines(
  summary: BudgetMonthSummary,
  level: DashboardLevel,
  names: LineNames,
  opened: boolean,
): DashboardLine[] {
  const families = expenseFamiliesOf(summary.families);

  if (level === 'families') {
    const nameById = new Map(names.families.map(({ id, name }) => [id, name]));
    return families.map((family) =>
      toLine(family.familyId, nameById.get(family.familyId) ?? '', family, opened),
    );
  }

  const nameById = new Map(names.categories.map(({ id, name }) => [id, name]));
  return families
    .flatMap((family) => family.categories)
    .map((category) =>
      toLine(category.categoryId, nameById.get(category.categoryId) ?? '', category, opened),
    );
}

/** Lignes en dérapage : montant décroissant, puis prévu décroissant, puis nom dans l'ordre de la langue. */
export function getOverruns(lines: readonly DashboardLine[], lang: string): DashboardLine[] {
  return lines
    .filter((line) => line.overrunCents > 0)
    .sort(
      (left, right) =>
        right.overrunCents - left.overrunCents ||
        right.plannedCents - left.plannedCents ||
        left.name.localeCompare(right.name, lang),
    );
}

/** Arrondi à l'entier le plus proche, sans jamais annoncer 100 % tant que l'engagé diffère du prévu. */
function committedPercent(committedCents: number, plannedCents: number): number {
  if (committedCents === plannedCents) {
    return 100;
  }
  // BigInt : 200 × un montant peut sortir des entiers sûrs.
  const planned = BigInt(plannedCents);
  const rounded = Number((BigInt(committedCents) * 200n + planned) / (2n * planned));
  return committedCents < plannedCents ? Math.min(rounded, 99) : Math.max(rounded, 101);
}

/** Statut global du mois sur l'engagé ; `null` si aucune dépense n'est prévue. */
export function getMonthStatus(
  committedCents: number,
  plannedCents: number,
  phase: MonthPhase,
): MonthStatus | null {
  if (plannedCents === 0) {
    return null;
  }

  const percent = committedPercent(committedCents, plannedCents);
  const lineStatus = getBudgetLineStatus(committedCents, plannedCents);

  if (lineStatus === 'over') {
    return { kind: 'over', tone: 'over', percent };
  }
  if (phase === 'past') {
    return { kind: 'withinBudget', tone: 'ok', percent };
  }
  if (lineStatus === 'under') {
    return { kind: 'underBudget', tone: 'ok', percent };
  }
  return committedCents === plannedCents
    ? { kind: 'planReached', tone: 'neutral', percent }
    : { kind: 'nearLimit', tone: 'warn', percent };
}

/** Identifiant de la ligne dans la carte prévu / réel, cible des pilules de l'en-tête. */
export function dashboardLineAnchorId(level: DashboardLevel, lineId: string): string {
  return level === 'families' ? `dashboard-family-${lineId}` : `dashboard-category-${lineId}`;
}

/** Suffixe des clés de traduction qui s'accordent (`….one`, `….other`), selon la langue affichée. */
export function pluralForm(count: number, lang: string): 'one' | 'other' {
  return new Intl.PluralRules(lang).select(count) === 'one' ? 'one' : 'other';
}
