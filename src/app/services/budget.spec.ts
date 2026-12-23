import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BudgetMonth } from '../models/budget-month';
import { CategoryRegularity } from '../models/category';
import { RecurringRule } from '../models/recurring-rule';
import {
  BudgetFamilySummary,
  BudgetMonthSummary,
  BudgetCategorySummary,
} from '../models/budget-summary';
import {
  BudgetService,
  PlannedAggregateOverflowError,
  TransactionAggregateOverflowError,
} from './budget';
import { CategoryService } from './category';
import { MonthContextService } from './month-context';
import { RecurringRuleService } from './recurring-rule';
import { TransactionService } from './transaction';
import { Transaction, TransactionInput } from '../models/transactions';

describe('Budget Service', () => {
  let service: BudgetService;
  let categoryService: CategoryService;
  let recurringRuleService: RecurringRuleService;
  let transactionService: TransactionService;
  let monthContext: MonthContextService;

  beforeEach(() => {
    categoryService = TestBed.inject(CategoryService);
    transactionService = TestBed.inject(TransactionService);
    monthContext = TestBed.inject(MonthContextService);
    recurringRuleService = TestBed.inject(RecurringRuleService);
    service = TestBed.inject(BudgetService);
  });

  it('démarre avec un état vide', () => {
    expect(service.lines()).toEqual([]);
  });

  it('crée une ligne prévue pour une catégorie', () => {
    const line = service.setPlannedAmount('2026-10', 'cat-2', 85000);

    expect(service.lines()).toHaveLength(1);
    expect(line).toEqual(
      expect.objectContaining({
        monthKey: '2026-10',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        plannedAmountCents: 85000,
      }),
    );
    expect(service.lines()[0]).toEqual(line);
  });

  it('enregistre les centimes saisis tels quels', () => {
    service.setPlannedAmount('2026-10', 'cat-3', 1234);

    expect(service.plannedCentsFor('2026-10', 'cat-3')).toBe(1234);
  });

  it('garantit une seule ligne par (mois, catégorie) et garde la dernière valeur', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);
    const updated = service.setPlannedAmount('2026-10', 'cat-2', 90000);

    expect(service.lines()).toHaveLength(1);
    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(90000);
    expect(updated?.plannedAmountCents).toBe(90000);
  });

  it('conserve l’identifiant de la ligne lors d’une mise à jour', () => {
    const first = service.setPlannedAmount('2026-10', 'cat-2', 85000);
    const second = service.setPlannedAmount('2026-10', 'cat-2', 90000);

    expect(second?.id).toBe(first?.id);
  });

  it('crée deux lignes distinctes pour la même catégorie sur deux mois', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);
    service.setPlannedAmount('2026-11', 'cat-2', 85000);

    expect(service.lines()).toHaveLength(2);
    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(85000);
    expect(service.plannedCentsFor('2026-11', 'cat-2')).toBe(85000);
  });

  it('retire la ligne existante quand le montant vaut 0 et renvoie null', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);

    const result = service.setPlannedAmount('2026-10', 'cat-2', 0);

    expect(result).toBeNull();
    expect(service.lines()).toHaveLength(0);
    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(0);
  });

  it('ne lève pas d’erreur quand on met à 0 une ligne absente', () => {
    expect(service.setPlannedAmount('2026-10', 'cat-2', 0)).toBeNull();
    expect(service.lines()).toEqual([]);
  });

  it('refuse un montant négatif', () => {
    expect(() => service.setPlannedAmount('2026-10', 'cat-2', -1)).toThrow('Invalid amount');
  });

  it('refuse un montant non entier sans supprimer la ligne existante', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);

    expect(() => service.setPlannedAmount('2026-10', 'cat-2', 85000.5)).toThrow('Invalid amount');
    expect(() => service.setPlannedAmount('2026-10', 'cat-2', -0.5)).toThrow('Invalid amount');
    expect(service.lines()).toHaveLength(1);
    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(85000);
  });

  it('refuse des euros passés à la place de centimes : 12.34 n’est pas un montant en centimes', () => {
    expect(() => service.setPlannedAmount('2026-10', 'cat-3', 12.34)).toThrow('Invalid amount');
    expect(service.lines()).toEqual([]);
  });

  it('accepte le plus grand montant sûr en centimes', () => {
    service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER);

    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(Number.MAX_SAFE_INTEGER);
  });

  describe('précontrôle des agrégats réels d’un ajout de transaction', () => {
    const expenseInput: TransactionInput = {
      label: 'Test dépense',
      familyId: 'fam-2',
      categoryId: 'cat-2',
      date: '2026-10-09',
      amountCents: 1,
    };
    const incomeInput: TransactionInput = {
      label: 'Test revenu',
      familyId: 'fam-1',
      categoryId: 'cat-1',
      date: '2026-10-09',
      amountCents: 1,
    };

    it('laisse passer un ajout normal sans muter les transactions, puis add() l’enregistre', () => {
      const transactionsBefore = transactionService.transactions();
      const countBefore = transactionsBefore.length;

      expect(() => service.assertTransactionAddable(expenseInput)).not.toThrow();
      expect(transactionService.transactions()).toBe(transactionsBefore);

      transactionService.add(expenseInput);
      expect(transactionService.transactions()).toHaveLength(countBefore + 1);
    });

    it('refuse sans mutation un ajout qui ferait dépasser la somme réelle de la catégorie', () => {
      transactionService.add({ ...expenseInput, amountCents: Number.MAX_SAFE_INTEGER });
      const transactionsBefore = transactionService.transactions();

      expect(() => service.assertTransactionAddable(expenseInput)).toThrow(
        TransactionAggregateOverflowError,
      );
      expect(transactionService.transactions()).toBe(transactionsBefore);
    });

    it('refuse sans mutation un revenu qui ferait dépasser la somme réelle des revenus du mois', () => {
      transactionService.add({ ...incomeInput, amountCents: Number.MAX_SAFE_INTEGER });
      const transactionsBefore = transactionService.transactions();

      expect(() => service.assertTransactionAddable(incomeInput)).toThrow(
        TransactionAggregateOverflowError,
      );
      expect(transactionService.transactions()).toBe(transactionsBefore);
    });

    it('refuse sans mutation un ajout qui ferait dépasser le solde de clôture propagé au mois suivant', () => {
      const julyIncome: TransactionInput = { ...incomeInput, date: '2026-07-15', amountCents: 1 };
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      const julyOpening = service.openingBalanceCentsFor('2026-07');
      const julyNet = service.actualClosingBalanceCentsFor('2026-07') - julyOpening;
      service.setOpeningBalanceOverride('2026-07', Number.MAX_SAFE_INTEGER - julyNet);
      const transactionsBefore = transactionService.transactions();
      const augustOpeningBefore = service.openingBalanceCentsFor('2026-08');

      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(Number.MAX_SAFE_INTEGER);
      expect(() => service.assertTransactionAddable(julyIncome)).toThrow(
        TransactionAggregateOverflowError,
      );
      expect(transactionService.transactions()).toBe(transactionsBefore);
      expect(service.openingBalanceCentsFor('2026-08')).toBe(augustOpeningBefore);
      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(Number.MAX_SAFE_INTEGER);
    });

    it('refuse sans mutation une suppression qui ferait dépasser le solde de clôture par la cascade', () => {
      transactionService.add({ ...incomeInput, date: '2026-07-15', amountCents: 1000 });
      const expense = transactionService.add({
        ...expenseInput,
        date: '2026-07-15',
        amountCents: 100,
      });
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      const julyNet =
        service.actualClosingBalanceCentsFor('2026-07') - service.openingBalanceCentsFor('2026-07');
      service.setOpeningBalanceOverride('2026-07', Number.MAX_SAFE_INTEGER - 50 - julyNet);
      const transactionsBefore = transactionService.transactions();

      expect(() => service.assertTransactionRemovable(expense.id)).toThrow(
        TransactionAggregateOverflowError,
      );
      expect(transactionService.transactions()).toBe(transactionsBefore);
      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(Number.MAX_SAFE_INTEGER - 50);
    });

    it('refuse sans mutation une modification qui ferait dépasser la somme réelle de la nouvelle catégorie', () => {
      const expense = transactionService.add({
        ...expenseInput,
        categoryId: 'cat-3',
        amountCents: 1,
      });
      const transactionsBefore = transactionService.transactions();

      expect(() =>
        service.assertTransactionUpdatable(expense.id, {
          ...expenseInput,
          amountCents: Number.MAX_SAFE_INTEGER,
        }),
      ).toThrow(TransactionAggregateOverflowError);
      expect(transactionService.transactions()).toBe(transactionsBefore);
    });

    it('contrôle une modification qui change le type (revenu → dépense) contre les totaux de dépenses', () => {
      const income = transactionService.add(incomeInput);
      const transactionsBefore = transactionService.transactions();

      expect(() =>
        service.assertTransactionUpdatable(income.id, {
          ...expenseInput,
          amountCents: Number.MAX_SAFE_INTEGER,
        }),
      ).toThrow(TransactionAggregateOverflowError);
      expect(transactionService.transactions()).toBe(transactionsBefore);
      expect(() => service.assertTransactionUpdatable(income.id, expenseInput)).not.toThrow();
    });
  });

  describe('garde-fou d’agrégat prévu', () => {
    it('refuse un centime de plus dans une autre catégorie de la même famille, sans mutation', () => {
      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER);
      const before = service.lines();

      expect(() => service.setPlannedAmount('2026-10', 'cat-3', 1)).toThrow(
        PlannedAggregateOverflowError,
      );
      expect(service.lines()).toBe(before);
      expect(service.plannedCentsFor('2026-10', 'cat-3')).toBe(0);
    });

    it('refuse la mise à jour d’une ligne existante qui ferait dépasser le total de sa famille', () => {
      service.setPlannedAmount('2026-10', 'cat-2', 100);
      service.setPlannedAmount('2026-10', 'cat-3', Number.MAX_SAFE_INTEGER - 100);
      const before = service.lines();

      expect(() => service.setPlannedAmount('2026-10', 'cat-2', 101)).toThrow(
        PlannedAggregateOverflowError,
      );
      expect(service.lines()).toBe(before);
      expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(100);
    });

    it('refuse le dépassement du total mensuel des dépenses, les lignes restant individuellement sûres', () => {
      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER - 10);
      const before = service.lines();

      // cat-5 appartient à fam-3 (dépense) : chaque ligne est sûre, leur somme mensuelle ne l'est pas.
      expect(() => service.setPlannedAmount('2026-10', 'cat-5', 11)).toThrow(
        PlannedAggregateOverflowError,
      );
      expect(service.lines()).toBe(before);
      expect(service.plannedCentsFor('2026-10', 'cat-5')).toBe(0);
    });

    it('refuse le dépassement du total mensuel des revenus, les lignes restant individuellement sûres', () => {
      categoryService.addFamily({
        id: 'fam-income-2',
        name: 'Autres revenus',
        type: 'income',
        color: '#2e7d32',
      });
      categoryService.addCategory({
        id: 'cat-income-2',
        name: 'Prime',
        familyId: 'fam-income-2',
        icon: 'gift',
      });
      service.setPlannedAmount('2026-10', 'cat-1', Number.MAX_SAFE_INTEGER - 10);
      const before = service.lines();

      expect(() => service.setPlannedAmount('2026-10', 'cat-income-2', 11)).toThrow(
        PlannedAggregateOverflowError,
      );
      expect(service.lines()).toBe(before);
      expect(service.plannedCentsFor('2026-10', 'cat-income-2')).toBe(0);
    });

    it('ne compte pas les lignes des autres mois dans le total mensuel', () => {
      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER);

      expect(service.setPlannedAmount('2026-11', 'cat-5', Number.MAX_SAFE_INTEGER)).toEqual(
        expect.objectContaining({
          monthKey: '2026-11',
          plannedAmountCents: Number.MAX_SAFE_INTEGER,
        }),
      );
    });

    it('accepte une mise à jour qui remplace la ligne sans la compter deux fois', () => {
      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER - 10);

      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER);

      expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(Number.MAX_SAFE_INTEGER);
      expect(service.lines()).toHaveLength(1);
    });

    it('libère de la place en mettant une ligne à 0 puis accepte une nouvelle ligne', () => {
      service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER);
      service.setPlannedAmount('2026-10', 'cat-2', 0);

      service.setPlannedAmount('2026-10', 'cat-3', Number.MAX_SAFE_INTEGER);

      expect(service.plannedCentsFor('2026-10', 'cat-3')).toBe(Number.MAX_SAFE_INTEGER);
    });
  });

  it('refuse un montant au-delà des entiers sûrs sans mutation', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);

    expect(() => service.setPlannedAmount('2026-10', 'cat-2', Number.MAX_SAFE_INTEGER + 1)).toThrow(
      'Invalid amount',
    );
    expect(service.plannedCentsFor('2026-10', 'cat-2')).toBe(85000);
  });

  it('refuse NaN', () => {
    expect(() => service.setPlannedAmount('2026-10', 'cat-2', NaN)).toThrow('Invalid amount');
  });

  it('refuse Infinity', () => {
    expect(() => service.setPlannedAmount('2026-10', 'cat-2', Infinity)).toThrow('Invalid amount');
  });

  it('refuse une catégorie inconnue', () => {
    expect(() => service.setPlannedAmount('2026-10', 'cat-99', 100)).toThrow('Unknown category');
  });

  it('refuse un mois invalide', () => {
    expect(() => service.setPlannedAmount('2026-13', 'cat-2', 100)).toThrow(
      'Invalid month key format',
    );
  });

  it('linesForMonth ne renvoie que les lignes du mois demandé', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);
    service.setPlannedAmount('2026-10', 'cat-3', 3000);
    service.setPlannedAmount('2026-11', 'cat-2', 85000);

    const october = service.linesForMonth('2026-10');

    expect(october).toHaveLength(2);
    expect(october.every((line) => line.monthKey === '2026-10')).toBe(true);
  });

  it('modifier le tableau renvoyé par linesForMonth ne modifie pas lines()', () => {
    service.setPlannedAmount('2026-10', 'cat-2', 85000);

    const october = service.linesForMonth('2026-10');
    october.splice(0);

    expect(october).toHaveLength(0);
    expect(service.lines()).toHaveLength(1);
  });

  describe('openMonth', () => {
    const buildRule = (overrides: Partial<RecurringRule>): RecurringRule => ({
      id: 'rule-test',
      seriesId: 'series-test',
      label: 'Règle de test',
      familyId: 'fam-2',
      categoryId: 'cat-2',
      amountCents: 85000,
      startMonth: '2026-07',
      active: true,
      ...overrides,
    });

    it('crée une ligne par règle active du mois de juillet, avec sourceRuleId', () => {
      const result = service.openMonth('2026-07');

      expect(result).toEqual({ monthKey: '2026-07', created: 3, skipped: 0, ignoredRuleIds: [] });
      expect(service.lines()).toEqual([
        expect.objectContaining({
          categoryId: 'cat-1',
          plannedAmountCents: 245000,
          sourceRuleId: 'rule-1',
        }),
        expect.objectContaining({
          categoryId: 'cat-2',
          plannedAmountCents: 85000,
          sourceRuleId: 'rule-2',
        }),
        expect.objectContaining({
          categoryId: 'cat-3',
          plannedAmountCents: 3999,
          sourceRuleId: 'rule-3',
        }),
      ]);
    });

    it('n’applique pas la règle inactive ni la règle terminée en octobre', () => {
      const result = service.openMonth('2026-10');

      expect(result).toEqual({ monthKey: '2026-10', created: 2, skipped: 0, ignoredRuleIds: [] });
      expect(service.lines().map((line) => line.sourceRuleId)).toEqual(['rule-1', 'rule-2']);
    });

    it('retient la première règle valide par catégorie et ignore les suivantes', () => {
      const ruleA = buildRule({ id: 'rule-a', amountCents: 85000 });
      const ruleB = buildRule({ id: 'rule-b', amountCents: 1000 });
      vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([ruleA, ruleB]);

      const result = service.openMonth('2026-07');

      expect(result).toEqual({
        monthKey: '2026-07',
        created: 1,
        skipped: 0,
        ignoredRuleIds: ['rule-b'],
      });
      expect(service.lines()).toEqual([
        expect.objectContaining({
          categoryId: 'cat-2',
          plannedAmountCents: 85000,
          sourceRuleId: 'rule-a',
        }),
      ]);
    });

    it.each([0, -1, 85000.5])(
      'ignore une règle à montant invalide (%s) sans créer de ligne',
      (amountCents) => {
        const rule = buildRule({ id: 'rule-invalid', amountCents });
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([rule]);

        const result = service.openMonth('2026-07');

        expect(result).toEqual({
          monthKey: '2026-07',
          created: 0,
          skipped: 0,
          ignoredRuleIds: ['rule-invalid'],
        });
        expect(service.lines()).toEqual([]);
      },
    );

    it('est idempotent : une seconde ouverture ne change rien et garde les mêmes id', () => {
      service.openMonth('2026-07');
      const firstIds = service.lines().map((line) => line.id);

      const second = service.openMonth('2026-07');

      expect(second).toEqual({ monthKey: '2026-07', created: 0, skipped: 0, ignoredRuleIds: [] });
      expect(service.lines().map((line) => line.id)).toEqual(firstIds);
      expect(service.months()).toHaveLength(1);
    });

    it('n’écrase pas une ligne saisie avant ouverture et la compte comme ignorée', () => {
      service.setPlannedAmount('2026-07', 'cat-2', 90000);

      const result = service.openMonth('2026-07');

      expect(result).toEqual({ monthKey: '2026-07', created: 2, skipped: 1, ignoredRuleIds: [] });
      expect(service.plannedCentsFor('2026-07', 'cat-2')).toBe(90000);
      expect(
        service.lines().find((line) => line.categoryId === 'cat-2')?.sourceRuleId,
      ).toBeUndefined();
    });

    it('ne recrée pas une ligne mise à 0 par l’utilisateur après ouverture', () => {
      service.openMonth('2026-07');
      service.setPlannedAmount('2026-07', 'cat-2', 0);

      const result = service.openMonth('2026-07');

      expect(result.created).toBe(0);
      expect(service.plannedCentsFor('2026-07', 'cat-2')).toBe(0);
    });

    it('synchronise une ligne récurrente modifiée manuellement sans l’écraser', () => {
      service.openMonth('2026-07');
      service.setPlannedAmount('2026-07', 'cat-2', 90000);
      const change = recurringRuleService.planVersionChange('rule-2', { amountCents: 95000 });

      service.applyRecurringRuleVersionChange(change, true);

      expect(service.linesForMonth('2026-07').find((line) => line.categoryId === 'cat-2')).toEqual(
        expect.objectContaining({ plannedAmountCents: 90000, sourceRuleId: undefined }),
      );
    });

    it('préserve une ligne récurrente effacée à zéro pendant la synchronisation', () => {
      service.openMonth('2026-07');
      service.setPlannedAmount('2026-07', 'cat-2', 0);
      const change = recurringRuleService.planVersionChange('rule-2', { amountCents: 95000 });

      service.applyRecurringRuleVersionChange(change, true);

      expect(service.linesForMonth('2026-07').some((line) => line.categoryId === 'cat-2')).toBe(
        false,
      );
      expect(service.recurringRuleSuppressions()).toContainEqual({
        monthKey: '2026-07',
        seriesId: 'series-2',
        categoryId: 'cat-2',
      });
    });

    it('retire la suppression à zéro lorsqu’un montant manuel positif est ressaisi', () => {
      service.openMonth('2026-07');
      service.setPlannedAmount('2026-07', 'cat-2', 0);

      service.setPlannedAmount('2026-07', 'cat-2', 91000);
      const change = recurringRuleService.planVersionChange('rule-2', { amountCents: 95000 });
      service.applyRecurringRuleVersionChange(change, true);

      expect(service.recurringRuleSuppressions()).toEqual([]);
      const line = service.linesForMonth('2026-07').find((item) => item.categoryId === 'cat-2');
      expect(line?.plannedAmountCents).toBe(91000);
      expect(line?.sourceRuleId).toBeUndefined();
    });

    it('laisse les mois préparés inchangés quand la synchronisation est refusée', () => {
      service.openMonth('2026-07');
      const previousLines = service.lines();
      const change = recurringRuleService.planVersionChange('rule-2', { amountCents: 95000 });

      service.applyRecurringRuleVersionChange(change, false);

      expect(service.lines()).toBe(previousLines);
      expect(service.plannedCentsFor('2026-07', 'cat-2')).toBe(85000);
      expect(
        recurringRuleService
          .activeRulesForMonth('2026-07')
          .find((rule) => rule.seriesId === 'series-2')?.amountCents,
      ).toBe(85000);
    });

    it('ne synchronise pas une règle créée vers les mois préparés existants', () => {
      service.openMonth('2026-07');
      const previousLines = service.lines();

      const createdRule = recurringRuleService.createRule({
        label: 'Assurance',
        familyId: 'fam-3',
        categoryId: 'cat-5',
        amountCents: 12500,
      });

      expect(service.lines()).toEqual(previousLines);
      service.openMonth(createdRule.startMonth);
      expect(
        service.linesForMonth(createdRule.startMonth).find((line) => line.categoryId === 'cat-5'),
      ).toEqual(
        expect.objectContaining({ plannedAmountCents: 12500, sourceRuleId: createdRule.id }),
      );
    });

    it('ne synchronise pas les mois non préparés', () => {
      const change = recurringRuleService.planVersionChange('rule-2', { amountCents: 95000 });

      service.applyRecurringRuleVersionChange(change, true);

      expect(service.linesForMonth('2026-07')).toEqual([]);
      service.openMonth('2026-07');
      expect(service.plannedCentsFor('2026-07', 'cat-2')).toBe(85000);
    });

    it('refuse atomiquement une synchronisation qui dépasse un agrégat sûr', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      const previousLines = service.lines();
      const previousRules = recurringRuleService.rules();
      const previousSuppressions = service.recurringRuleSuppressions();
      const change = recurringRuleService.planVersionChange('rule-2', {
        amountCents: Number.MAX_SAFE_INTEGER - 100,
      });

      expect(() => service.applyRecurringRuleVersionChange(change, true)).toThrow(
        PlannedAggregateOverflowError,
      );
      expect(service.lines()).toBe(previousLines);
      expect(recurringRuleService.rules()).toBe(previousRules);
      expect(service.recurringRuleSuppressions()).toBe(previousSuppressions);
    });

    it('ignore et signale une règle dont la catégorie est inconnue', () => {
      const rule = buildRule({ id: 'rule-99', categoryId: 'cat-99' });
      vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([rule]);

      const result = service.openMonth('2026-07');

      expect(result).toEqual({
        monthKey: '2026-07',
        created: 0,
        skipped: 0,
        ignoredRuleIds: ['rule-99'],
      });
      expect(service.lines()).toEqual([]);
    });

    it('ignore et signale une règle dont le familyId ne correspond pas à la catégorie', () => {
      const rule = buildRule({ id: 'rule-mismatch', familyId: 'fam-1', categoryId: 'cat-2' });
      vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([rule]);

      const result = service.openMonth('2026-07');

      expect(result).toEqual({
        monthKey: '2026-07',
        created: 0,
        skipped: 0,
        ignoredRuleIds: ['rule-mismatch'],
      });
      expect(service.lines()).toEqual([]);
    });

    it('refuse un mois invalide', () => {
      expect(() => service.openMonth('2026-13')).toThrow('Invalid month key format');
    });

    describe('garde-fou d’agrégat à l’ouverture', () => {
      it('refuse des règles individuellement sûres qui dépassent ensemble la famille, sans rien créer', () => {
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({
            id: 'rule-big',
            categoryId: 'cat-2',
            amountCents: Number.MAX_SAFE_INTEGER - 100,
          }),
          buildRule({ id: 'rule-over', categoryId: 'cat-3', amountCents: 200 }),
        ]);
        const before = service.lines();

        expect(() => service.openMonth('2026-07')).toThrow(PlannedAggregateOverflowError);
        expect(service.lines()).toBe(before);
        expect(service.isMonthOpened('2026-07')).toBe(false);
        expect(service.months().some((month) => month.initialized)).toBe(false);
      });

      it('refuse un dépassement du total mensuel des dépenses porté par deux familles sûres, sans mutation', () => {
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({
            id: 'rule-big',
            categoryId: 'cat-2',
            amountCents: Number.MAX_SAFE_INTEGER - 100,
          }),
          buildRule({
            id: 'rule-other',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 200,
          }),
        ]);
        const before = service.lines();

        expect(() => service.openMonth('2026-07')).toThrow(PlannedAggregateOverflowError);
        expect(service.lines()).toBe(before);
        expect(service.plannedCentsFor('2026-07', 'cat-5')).toBe(0);
        expect(service.isMonthOpened('2026-07')).toBe(false);
      });

      it('ne crée aucune ligne valide quand une seule candidate dépasse avec une ligne existante', () => {
        service.setPlannedAmount('2026-07', 'cat-3', Number.MAX_SAFE_INTEGER - 100);
        const before = service.lines();
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({
            id: 'rule-ok',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 1000,
          }),
          buildRule({ id: 'rule-over', categoryId: 'cat-2', amountCents: 200 }),
        ]);

        expect(() => service.openMonth('2026-07')).toThrow(PlannedAggregateOverflowError);
        expect(service.lines()).toBe(before);
        expect(service.plannedCentsFor('2026-07', 'cat-5')).toBe(0);
        expect(service.plannedCentsFor('2026-07', 'cat-2')).toBe(0);
        expect(service.isMonthOpened('2026-07')).toBe(false);
      });

      it('accepte exactement Number.MAX_SAFE_INTEGER au total mensuel des dépenses', () => {
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({
            id: 'rule-big',
            categoryId: 'cat-2',
            amountCents: Number.MAX_SAFE_INTEGER - 100,
          }),
          buildRule({
            id: 'rule-edge',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 100,
          }),
        ]);

        const result = service.openMonth('2026-07');

        expect(result.created).toBe(2);
        expect(service.isMonthOpened('2026-07')).toBe(true);
        expect(service.plannedCentsFor('2026-07', 'cat-5')).toBe(100);
      });

      it('ignore une règle au montant non sûr comme une règle invalide, sans bloquer les autres', () => {
        vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({ id: 'rule-unsafe', categoryId: 'cat-2', amountCents: 2 ** 53 }),
          buildRule({
            id: 'rule-ok',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 1000,
          }),
        ]);

        const result = service.openMonth('2026-07');

        expect(result).toEqual({
          monthKey: '2026-07',
          created: 1,
          skipped: 0,
          ignoredRuleIds: ['rule-unsafe'],
        });
        expect(service.plannedCentsFor('2026-07', 'cat-5')).toBe(1000);
      });

      it('permet d’ouvrir le mois après correction des règles qui avaient été refusées', () => {
        const spy = vi.spyOn(recurringRuleService, 'activeRulesForMonth').mockReturnValue([
          buildRule({
            id: 'rule-big',
            categoryId: 'cat-2',
            amountCents: Number.MAX_SAFE_INTEGER - 100,
          }),
          buildRule({
            id: 'rule-over',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 200,
          }),
        ]);
        expect(() => service.openMonth('2026-07')).toThrow(PlannedAggregateOverflowError);

        spy.mockReturnValue([
          buildRule({ id: 'rule-big', categoryId: 'cat-2', amountCents: 85000 }),
          buildRule({
            id: 'rule-over',
            categoryId: 'cat-5',
            familyId: 'fam-3',
            amountCents: 200,
          }),
        ]);
        const result = service.openMonth('2026-07');

        expect(result.created).toBe(2);
        expect(service.isMonthOpened('2026-07')).toBe(true);
      });
    });

    it('indique si un mois est ouvert', () => {
      expect(service.isMonthOpened('2026-07')).toBe(false);

      service.openMonth('2026-07');

      expect(service.isMonthOpened('2026-07')).toBe(true);
    });
  });

  describe('monthSummary', () => {
    type SummaryAmountKey = 'plannedAmountCents' | 'actualAmountCents' | 'varianceCents';

    const findFamily = (summary: BudgetMonthSummary, familyId: string): BudgetFamilySummary => {
      const family = summary.families.find((item) => item.familyId === familyId);
      if (!family) {
        throw new Error(`Missing family ${familyId}`);
      }
      return family;
    };

    const findCategory = (
      summary: BudgetMonthSummary,
      categoryId: string,
    ): BudgetCategorySummary => {
      const category = summary.families
        .flatMap((family) => family.categories)
        .find((item) => item.categoryId === categoryId);
      if (!category) {
        throw new Error(`Missing category ${categoryId}`);
      }
      return category;
    };

    const sumOf = (items: BudgetCategorySummary[], key: SummaryAmountKey): number =>
      items.reduce((total, item) => total + item[key], 0);

    beforeEach(() => {
      monthContext.setMonth('2026-07');
    });

    it('calcule les réels de juillet depuis les transactions des mocks', () => {
      const summary = service.monthSummary();

      expect(summary.monthKey).toBe('2026-07');
      expect(findCategory(summary, 'cat-1')).toEqual(
        expect.objectContaining({
          familyId: 'fam-1',
          familyType: 'income',
          plannedAmountCents: 0,
          actualAmountCents: 245000,
          varianceCents: 245000,
        }),
      );
      expect(findCategory(summary, 'cat-2').actualAmountCents).toBe(85000);
      expect(findFamily(summary, 'fam-1').actualAmountCents).toBe(245000);
      expect(findFamily(summary, 'fam-2').actualAmountCents).toBe(85000);
      expect(findFamily(summary, 'fam-3').actualAmountCents).toBe(0);
    });

    it('garde toutes les familles dans l’ordre du CategoryService, y compris fam-4 vide', () => {
      const summary = service.monthSummary();

      expect(summary.families.map((family) => family.familyId)).toEqual(
        categoryService.families().map((family) => family.id),
      );
      expect(findFamily(summary, 'fam-4')).toEqual({
        familyId: 'fam-4',
        familyType: 'saving',
        plannedAmountCents: 0,
        actualAmountCents: 0,
        varianceCents: 0,
        consumptionRate: undefined,
        status: undefined,
        categories: [],
        reservedFixedCents: 0,
        nonFixedPlannedCents: 0,
        nonFixedActualCents: 0,
        isFullyFixed: false,
      });
    });

    it('donne un réel à 0, un écart négatif, un taux 0 et le statut under à un prévu sans transaction', () => {
      service.setPlannedAmount('2026-07', 'cat-5', 10000);
      const summary = service.monthSummary();

      expect(findCategory(summary, 'cat-5')).toEqual(
        expect.objectContaining({
          plannedAmountCents: 10000,
          actualAmountCents: 0,
          varianceCents: -10000,
          consumptionRate: 0,
          status: 'under',
        }),
      );
      expect(findFamily(summary, 'fam-3')).toEqual(
        expect.objectContaining({
          plannedAmountCents: 10000,
          actualAmountCents: 0,
          varianceCents: -10000,
          consumptionRate: 0,
          status: 'under',
        }),
      );
    });

    it('garde une catégorie avec réel sans prévu, taux et statut indéfinis', () => {
      monthContext.setMonth('2026-08');
      const summary = service.monthSummary();

      expect(findCategory(summary, 'cat-3')).toEqual(
        expect.objectContaining({
          plannedAmountCents: 0,
          actualAmountCents: 3999,
          varianceCents: 3999,
          consumptionRate: undefined,
          status: undefined,
        }),
      );
    });

    it('agrège le réel d’une famille dont le prévu total vaut 0, taux et statut indéfinis', () => {
      monthContext.setMonth('2026-08');
      const family = findFamily(service.monthSummary(), 'fam-2');

      expect(family).toEqual(
        expect.objectContaining({
          plannedAmountCents: 0,
          actualAmountCents: 11239,
          varianceCents: 11239,
          consumptionRate: undefined,
          status: undefined,
        }),
      );
    });

    it('calcule le ratio et le statut d’un revenu : salaire de juillet 245000 pour prévu 200000 est over', () => {
      service.setPlannedAmount('2026-07', 'cat-1', 200000);
      const summary = service.monthSummary();
      const expected = {
        plannedAmountCents: 200000,
        actualAmountCents: 245000,
        varianceCents: 45000,
        consumptionRate: 1.225,
        status: 'over',
      };

      expect(findCategory(summary, 'cat-1')).toEqual(
        expect.objectContaining({ familyType: 'income', ...expected }),
      );
      expect(findFamily(summary, 'fam-1')).toEqual(expect.objectContaining(expected));
    });

    it.each([
      { categoryId: 'cat-2', plannedCents: 106250, expected: 'under' },
      { categoryId: 'cat-2', plannedCents: 100000, expected: 'on-track' },
      { categoryId: 'cat-2', plannedCents: 85000, expected: 'on-track' },
      { categoryId: 'cat-2', plannedCents: 70000, expected: 'over' },
      { categoryId: 'cat-1', plannedCents: 400000, expected: 'under' },
      { categoryId: 'cat-1', plannedCents: 306250, expected: 'under' },
      { categoryId: 'cat-1', plannedCents: 300000, expected: 'on-track' },
      { categoryId: 'cat-1', plannedCents: 200000, expected: 'over' },
    ])(
      'applique les seuils de statut à $categoryId prévu $plannedCents centimes → $expected',
      ({ categoryId, plannedCents, expected }) => {
        service.setPlannedAmount('2026-07', categoryId, plannedCents);

        expect(findCategory(service.monthSummary(), categoryId).status).toBe(expected);
      },
    );

    it('agrège une famille comme la somme de ses catégories', () => {
      monthContext.setMonth('2026-08');
      service.setPlannedAmount('2026-08', 'cat-3', 5000);
      service.setPlannedAmount('2026-08', 'cat-4', 10000);
      const family = findFamily(service.monthSummary(), 'fam-2');
      const categories = family.categories;

      expect(categories.map((category) => category.categoryId)).toEqual([
        'cat-2',
        'cat-3',
        'cat-4',
      ]);
      expect(family).toEqual(
        expect.objectContaining({
          plannedAmountCents: 15000,
          actualAmountCents: 11239,
          varianceCents: -3761,
          status: 'under',
        }),
      );
      expect(sumOf(categories, 'plannedAmountCents')).toBe(family.plannedAmountCents);
      expect(sumOf(categories, 'actualAmountCents')).toBe(family.actualAmountCents);
      expect(sumOf(categories, 'varianceCents')).toBe(family.varianceCents);
    });

    it('calcule le bandeau d’allocation : revenus prévus, dépenses prévues et non alloué', () => {
      service.setPlannedAmount('2026-07', 'cat-1', 200000);
      service.setPlannedAmount('2026-07', 'cat-2', 100000);
      service.setPlannedAmount('2026-07', 'cat-5', 30000);
      const summary = service.monthSummary();

      expect(summary.incomePlannedCents).toBe(200000);
      expect(summary.expensePlannedCents).toBe(130000);
      expect(summary.unallocatedCents).toBe(70000);
    });

    it('autorise un montant non alloué négatif dans le bandeau', () => {
      service.setPlannedAmount('2026-07', 'cat-1', 100000);
      service.setPlannedAmount('2026-07', 'cat-2', 150000);
      const summary = service.monthSummary();

      expect(summary.incomePlannedCents).toBe(100000);
      expect(summary.expensePlannedCents).toBe(150000);
      expect(summary.unallocatedCents).toBe(-50000);
    });

    describe('clôture budgétée', () => {
      const clearPlannedFor = (monthKey: string): void => {
        categoryService
          .categories()
          .forEach((category) => service.setPlannedAmount(monthKey, category.id, 0));
      };

      it('vaut ouverture + revenus prévus − dépenses prévues quand le résultat est positif', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', 50000);
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);
        const summary = service.monthSummary();

        expect(summary.openingBalanceCents).toBe(50000);
        expect(summary.incomePlannedCents).toBe(200000);
        expect(summary.expensePlannedCents).toBe(100000);
        expect(summary.budgetedClosingBalanceCents).toBe(150000);
      });

      it('vaut zéro quand revenus et dépenses prévus s’équilibrent sans ouverture', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setPlannedAmount('2026-07', 'cat-1', 100000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);

        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(0);
      });

      it('peut être négative quand les dépenses prévues dépassent les revenus et l’ouverture', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setPlannedAmount('2026-07', 'cat-1', 100000);
        service.setPlannedAmount('2026-07', 'cat-2', 150000);

        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(-50000);
      });

      it('se recalcule avec l’ouverture du mois affiché après un changement de mois', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', 50000);
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);
        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(150000);

        monthContext.setMonth('2026-08');
        service.setPlannedAmount('2026-08', 'cat-1', 10000);
        const august = service.monthSummary();

        expect(august.monthKey).toBe('2026-08');
        expect(august.openingBalanceCents).toBe(service.actualClosingBalanceCentsFor('2026-07'));
        expect(august.budgetedClosingBalanceCents).toBe(august.openingBalanceCents + 10000);
      });

      it('expose null au lieu d’une valeur arrondie quand le résultat sort de la plage sûre', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', -Number.MAX_SAFE_INTEGER);
        service.setPlannedAmount('2026-07', 'cat-2', 1);
        const summary = service.monthSummary();

        expect(summary.openingBalanceCents).toBe(-Number.MAX_SAFE_INTEGER);
        expect(summary.budgetedClosingBalanceCents).toBeNull();
      });

      it('prévisualise la clôture pour un brouillon d’ouverture sans rien enregistrer', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', 50000);
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);

        expect(service.previewBudgetedClosingBalanceCents(-30000)).toBe(70000);
        expect(service.previewBudgetedClosingBalanceCents(0)).toBe(100000);
        expect(service.monthSummary().openingBalanceCents).toBe(50000);
        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(150000);
      });

      it('prévisualise null hors plage sûre plutôt qu’une valeur arrondie', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setPlannedAmount('2026-07', 'cat-1', 100000);

        expect(service.previewBudgetedClosingBalanceCents(Number.MAX_SAFE_INTEGER)).toBeNull();
      });
    });

    it('se met à jour quand MonthContextService change le mois', () => {
      expect(service.monthSummary().monthKey).toBe('2026-07');

      monthContext.setMonth('2026-08');

      expect(service.monthSummary().monthKey).toBe('2026-08');
      expect(findFamily(service.monthSummary(), 'fam-2').actualAmountCents).toBe(11239);
    });

    it('se met à jour quand les transactions ou les lignes prévues changent', () => {
      expect(findCategory(service.monthSummary(), 'cat-2').actualAmountCents).toBe(85000);

      transactionService.add({
        label: 'Loyer supplémentaire',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-07-15',
        amountCents: 1000,
      });
      expect(findCategory(service.monthSummary(), 'cat-2').actualAmountCents).toBe(86000);

      service.setPlannedAmount('2026-07', 'cat-2', 100000);
      expect(findCategory(service.monthSummary(), 'cat-2')).toEqual(
        expect.objectContaining({ plannedAmountCents: 100000, status: 'on-track' }),
      );

      transactionService.add({
        label: 'Loyer d’août',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-08-10',
        amountCents: 500,
      });
      expect(findCategory(service.monthSummary(), 'cat-2').actualAmountCents).toBe(86000);
    });
  });

  describe('solde d’ouverture et report', () => {
    const monthOf = (monthKey: string): BudgetMonth | undefined =>
      service.months().find((month) => month.monthKey === monthKey);

    it('ouvre juillet sans juin initialisé à 0 et calcule sa clôture réelle', () => {
      service.openMonth('2026-07');

      expect(monthOf('2026-07')).toEqual(
        expect.objectContaining({
          openingBalanceCents: 0,
          openingBalanceOverridden: false,
          initialized: true,
        }),
      );
      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(160000);
    });

    it('reporte la clôture réelle de juillet sur l’ouverture d’août', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');

      expect(monthOf('2026-08')?.openingBalanceCents).toBe(160000);
      expect(service.openingBalanceCentsFor('2026-08')).toBe(160000);
    });

    it('ne change pas la clôture réelle quand seul le prévu change', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');

      service.setPlannedAmount('2026-07', 'cat-2', 200000);

      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(160000);
      expect(monthOf('2026-08')?.openingBalanceCents).toBe(160000);
    });

    it('recalcule la clôture de juillet et l’ouverture d’août après une nouvelle transaction', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');

      transactionService.add({
        label: 'Achat imprévu',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-07-15',
        amountCents: 10000,
      });

      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(150000);
      expect(monthOf('2026-08')?.openingBalanceCents).toBe(150000);
    });

    it('conserve un ajustement manuel négatif et recalcule la clôture réelle du mois ajusté', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');

      const adjusted = service.setOpeningBalanceOverride('2026-08', -5000);

      expect(adjusted).toEqual(
        expect.objectContaining({
          openingBalanceCents: -5000,
          openingBalanceOverridden: true,
        }),
      );
      expect(monthOf('2026-08')?.openingBalanceCents).toBe(-5000);
      expect(service.actualClosingBalanceCentsFor('2026-08')).toBe(15761);
    });

    it('fait suivre septembre et les mois suivants depuis la clôture d’août, sans toucher à l’ajustement d’août', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      service.openMonth('2026-09');
      service.openMonth('2026-10');
      service.setOpeningBalanceOverride('2026-08', -5000);

      expect(monthOf('2026-09')?.openingBalanceCents).toBe(15761);
      expect(monthOf('2026-10')?.openingBalanceCents).toBe(251131);

      transactionService.add({
        label: 'Dépense de juillet',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-07-20',
        amountCents: 1000,
      });

      expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(159000);
      expect(monthOf('2026-08')?.openingBalanceCents).toBe(-5000);
      expect(monthOf('2026-09')?.openingBalanceCents).toBe(15761);
      expect(monthOf('2026-10')?.openingBalanceCents).toBe(251131);
    });

    it('garde deux ajustements fixes et reprend le report après chacun', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      service.openMonth('2026-09');
      service.openMonth('2026-10');
      service.openMonth('2026-11');
      service.setOpeningBalanceOverride('2026-08', -5000);
      service.setOpeningBalanceOverride('2026-10', 100000);

      transactionService.add({
        label: 'Dépense de juillet',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-07-20',
        amountCents: 1000,
      });

      expect(monthOf('2026-08')?.openingBalanceCents).toBe(-5000);
      expect(monthOf('2026-09')?.openingBalanceCents).toBe(15761);
      expect(monthOf('2026-10')?.openingBalanceCents).toBe(100000);
      expect(monthOf('2026-11')?.openingBalanceCents).toBe(338150);
    });

    it('efface un ajustement et remet le report automatique sur les mois suivants', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-08');
      service.openMonth('2026-09');
      service.setOpeningBalanceOverride('2026-08', -5000);

      const cleared = service.clearOpeningBalanceOverride('2026-08');

      expect(cleared).toEqual(
        expect.objectContaining({ openingBalanceCents: 160000, openingBalanceOverridden: false }),
      );
      expect(monthOf('2026-09')?.openingBalanceCents).toBe(180761);
    });

    it('refuse d’ajuster ou d’effacer un mois non initialisé', () => {
      expect(() => service.setOpeningBalanceOverride('2026-08', 0)).toThrow(
        'Budget month not initialized',
      );
      expect(() => service.clearOpeningBalanceOverride('2026-08')).toThrow(
        'Budget month not initialized',
      );
      expect(service.months()).toEqual([]);
    });

    it('refuse une ouverture non entière sans modifier l’état', () => {
      service.openMonth('2026-07');
      const before = service.months();

      expect(() => service.setOpeningBalanceOverride('2026-07', 1.5)).toThrow(
        'Invalid opening balance',
      );
      expect(service.months()).toEqual(before);
    });

    it('ouvre septembre à 0 sans août, puis recalcule la chaîne à l’ouverture d’août', () => {
      service.openMonth('2026-07');
      service.openMonth('2026-09');

      expect(monthOf('2026-09')?.openingBalanceCents).toBe(0);

      service.openMonth('2026-08');

      expect(monthOf('2026-08')?.openingBalanceCents).toBe(160000);
      expect(monthOf('2026-09')?.openingBalanceCents).toBe(180761);
    });

    it('lit le report d’un mois non initialisé sans l’initialiser', () => {
      service.openMonth('2026-07');
      const monthsBefore = service.months();

      expect(service.openingBalanceCentsFor('2026-08')).toBe(160000);
      expect(service.actualClosingBalanceCentsFor('2026-08')).toBe(
        service.openingBalanceCentsFor('2026-08') + 32000 - (3999 + 7240),
      );
      expect(service.actualClosingBalanceCentsFor('2026-08')).toBe(180761);
      expect(service.isMonthOpened('2026-08')).toBe(false);
      expect(service.months()).toEqual(monthsBefore);
      expect(service.months()).toHaveLength(1);
    });

    it('expose dans monthSummary les soldes d’ouverture et de clôture réelle, réactifs', () => {
      service.openMonth('2026-07');
      monthContext.setMonth('2026-07');

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ openingBalanceCents: 0, actualClosingBalanceCents: 160000 }),
      );

      monthContext.setMonth('2026-08');
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ openingBalanceCents: 160000, actualClosingBalanceCents: 180761 }),
      );

      service.openMonth('2026-08');
      service.setOpeningBalanceOverride('2026-08', -5000);
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ openingBalanceCents: -5000, actualClosingBalanceCents: 15761 }),
      );

      transactionService.add({
        label: 'Dépense d’août',
        familyId: 'fam-2',
        categoryId: 'cat-2',
        date: '2026-08-20',
        amountCents: 1000,
      });
      expect(service.monthSummary().actualClosingBalanceCents).toBe(
        service.actualClosingBalanceCentsFor('2026-08'),
      );
      expect(service.monthSummary().actualClosingBalanceCents).toBe(14761);
    });
  });

  describe('famille de type saving', () => {
    const savingInputOn = (date: string, amountCents: number): TransactionInput => ({
      label: 'Mise de côté',
      familyId: 'fam-saving',
      categoryId: 'cat-saving',
      date,
      amountCents,
    });
    const clearPlannedFor = (monthKey: string): void => {
      categoryService
        .categories()
        .forEach((category) => service.setPlannedAmount(monthKey, category.id, 0));
    };
    /** Ouvre juillet puis fixe sa clôture réelle à `target`, en tenant compte de ses transactions. */
    const pinJulyClosing = (target: number): void => {
      service.openMonth('2026-07');
      const julyNet =
        service.actualClosingBalanceCentsFor('2026-07') - service.openingBalanceCentsFor('2026-07');
      service.setOpeningBalanceOverride('2026-07', target - julyNet);
    };

    beforeEach(() => {
      categoryService.addFamily({
        id: 'fam-saving',
        name: 'Mise de côté',
        type: 'saving',
        color: '#2196F3',
      });
      categoryService.addCategory({
        id: 'cat-saving',
        name: 'Livret',
        familyId: 'fam-saving',
        icon: '',
      });
      monthContext.setMonth('2026-07');
    });

    describe('prévu', () => {
      it('vaut 0 sans prévu d’épargne et laisse les autres totaux inchangés', () => {
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);
        const summary = service.monthSummary();

        expect(summary.savingPlannedCents).toBe(0);
        expect(summary.expensePlannedCents).toBe(100000);
        expect(summary.unallocatedCents).toBe(100000);
      });

      it('n’entre pas dans les dépenses prévues et réduit le montant non alloué', () => {
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);
        service.setPlannedAmount('2026-07', 'cat-saving', 30000);
        const summary = service.monthSummary();

        expect(summary.incomePlannedCents).toBe(200000);
        expect(summary.expensePlannedCents).toBe(100000);
        expect(summary.savingPlannedCents).toBe(30000);
        expect(summary.unallocatedCents).toBe(70000);
        expect(summary.families.find((item) => item.familyId === 'fam-saving')).toEqual(
          expect.objectContaining({ familyType: 'saving', plannedAmountCents: 30000 }),
        );
      });

      it('réduit la clôture budgétée, y compris dans la prévisualisation du brouillon', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', 50000);
        service.setPlannedAmount('2026-07', 'cat-1', 200000);
        service.setPlannedAmount('2026-07', 'cat-2', 100000);
        service.setPlannedAmount('2026-07', 'cat-saving', 30000);

        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(120000);
        expect(service.previewBudgetedClosingBalanceCents(-30000)).toBe(40000);
      });

      it('expose null quand seule l’épargne fait sortir la clôture budgétée de la plage sûre', () => {
        service.openMonth('2026-07');
        clearPlannedFor('2026-07');
        service.setOpeningBalanceOverride('2026-07', -Number.MAX_SAFE_INTEGER);

        expect(service.monthSummary().budgetedClosingBalanceCents).toBe(-Number.MAX_SAFE_INTEGER);

        service.setPlannedAmount('2026-07', 'cat-saving', 1);

        expect(service.monthSummary().budgetedClosingBalanceCents).toBeNull();
        expect(service.previewBudgetedClosingBalanceCents(-Number.MAX_SAFE_INTEGER)).toBeNull();
      });
    });

    describe('réel et cascade du solde d’ouverture', () => {
      it('expose l’épargne réelle du mois affiché, sans les dépenses, les revenus ni les autres mois', () => {
        expect(service.monthSummary().savingActualCents).toBe(0);

        transactionService.add(savingInputOn('2026-07-05', 20000));
        transactionService.add(savingInputOn('2026-07-25', 5000));
        transactionService.add(savingInputOn('2026-08-01', 7000));

        expect(service.monthSummary().savingActualCents).toBe(25000);
      });

      it('réduit la clôture réelle et l’ouverture automatique du mois suivant', () => {
        service.openMonth('2026-07');
        service.openMonth('2026-08');

        transactionService.add(savingInputOn('2026-07-15', 10000));

        expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(150000);
        expect(service.openingBalanceCentsFor('2026-08')).toBe(150000);
        expect(service.actualClosingBalanceCentsFor('2026-08')).toBe(170761);
      });

      it('laisse fixe l’ouverture d’un mois suivant surchargé', () => {
        service.openMonth('2026-07');
        service.openMonth('2026-08');
        service.setOpeningBalanceOverride('2026-08', -5000);

        transactionService.add(savingInputOn('2026-07-15', 10000));

        expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(150000);
        expect(service.openingBalanceCentsFor('2026-08')).toBe(-5000);
        expect(service.actualClosingBalanceCentsFor('2026-08')).toBe(15761);
      });

      it('ne change pas la clôture réelle quand seul le prévu d’épargne change', () => {
        service.openMonth('2026-07');

        service.setPlannedAmount('2026-07', 'cat-saving', 50000);

        expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(160000);
      });
    });

    describe('précontrôle d’une transaction saving', () => {
      it('accepte un ajout normal sans muter les transactions, puis add() l’enregistre', () => {
        const input = savingInputOn('2026-07-15', 1000);
        const before = transactionService.transactions();

        expect(() => service.assertTransactionAddable(input)).not.toThrow();
        expect(transactionService.transactions()).toBe(before);

        expect(transactionService.add(input).type).toBe('saving');
      });

      it('refuse sans mutation un ajout qui fait sortir la clôture propagée de la plage sûre vers le bas', () => {
        transactionService.add(savingInputOn('2026-07-01', 200000));
        service.openMonth('2026-08');
        pinJulyClosing(-Number.MAX_SAFE_INTEGER);
        const before = transactionService.transactions();

        expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(-Number.MAX_SAFE_INTEGER);
        expect(() => service.assertTransactionAddable(savingInputOn('2026-07-20', 1))).toThrow(
          TransactionAggregateOverflowError,
        );
        expect(transactionService.transactions()).toBe(before);
        expect(service.actualClosingBalanceCentsFor('2026-07')).toBe(-Number.MAX_SAFE_INTEGER);
      });

      it('accepte un revenu au même seuil, car il remonte la clôture', () => {
        transactionService.add(savingInputOn('2026-07-01', 200000));
        pinJulyClosing(-Number.MAX_SAFE_INTEGER);

        expect(() =>
          service.assertTransactionAddable({
            label: 'Retrait d’épargne',
            familyId: 'fam-1',
            categoryId: 'cat-1',
            date: '2026-07-20',
            amountCents: 1,
          }),
        ).not.toThrow();
      });

      it('contrôle une modification d’épargne contre la cascade, dans les deux sens', () => {
        transactionService.add(savingInputOn('2026-07-01', 200000));
        const saving = transactionService.add(savingInputOn('2026-07-02', 1));
        pinJulyClosing(-Number.MAX_SAFE_INTEGER + 500);
        const before = transactionService.transactions();

        expect(() =>
          service.assertTransactionUpdatable(saving.id, savingInputOn('2026-07-02', 400)),
        ).not.toThrow();
        expect(() =>
          service.assertTransactionUpdatable(saving.id, savingInputOn('2026-07-02', 1000)),
        ).toThrow(TransactionAggregateOverflowError);
        expect(transactionService.transactions()).toBe(before);
      });

      it('contrôle le passage d’une dépense à l’épargne contre le total saving, séparé des dépenses', () => {
        const expense = transactionService.add({
          label: 'Courses',
          familyId: 'fam-2',
          categoryId: 'cat-2',
          date: '2026-10-09',
          amountCents: Number.MAX_SAFE_INTEGER - 1000,
        });
        const before = transactionService.transactions();

        // L'épargne ne s'additionne pas aux dépenses : leurs totaux de type sont distincts.
        expect(() =>
          service.assertTransactionAddable(savingInputOn('2026-10-09', 5000)),
        ).not.toThrow();
        expect(() =>
          service.assertTransactionUpdatable(expense.id, savingInputOn('2026-10-09', 5000)),
        ).not.toThrow();
        expect(transactionService.transactions()).toBe(before);
      });

      it('contrôle une suppression d’épargne contre la cascade : retirer une sortie relève les clôtures suivantes', () => {
        const saving = transactionService.add(savingInputOn('2026-07-15', 100));
        // Août (mocks) ajoute 20 761 centimes de net : sa clôture vaut alors Number.MAX_SAFE_INTEGER − 50.
        pinJulyClosing(Number.MAX_SAFE_INTEGER - 50 - 20761);
        const before = transactionService.transactions();

        expect(() => service.assertTransactionRemovable(saving.id)).toThrow(
          TransactionAggregateOverflowError,
        );
        expect(transactionService.transactions()).toBe(before);

        pinJulyClosing(Number.MAX_SAFE_INTEGER - 100000);

        expect(() => service.assertTransactionRemovable(saving.id)).not.toThrow();
      });
    });

    describe('mois mêlant revenus, dépenses et épargne', () => {
      it('donne des totaux prévus et réels exacts au centime', () => {
        monthContext.setMonth('2026-09');
        service.openMonth('2026-09');
        clearPlannedFor('2026-09');
        transactionService.add({
          label: 'Prime',
          familyId: 'fam-1',
          categoryId: 'cat-1',
          date: '2026-09-03',
          amountCents: 999,
        });
        transactionService.add({
          label: 'Loyer d’appoint',
          familyId: 'fam-2',
          categoryId: 'cat-2',
          date: '2026-09-10',
          amountCents: 1234,
        });
        transactionService.add(savingInputOn('2026-09-05', 50000));
        transactionService.add(savingInputOn('2026-09-25', 777));
        service.setPlannedAmount('2026-09', 'cat-1', 250000);
        service.setPlannedAmount('2026-09', 'cat-2', 120000);
        service.setPlannedAmount('2026-09', 'cat-5', 30000);
        service.setPlannedAmount('2026-09', 'cat-saving', 40001);

        const summary = service.monthSummary();
        const actualOf = (familyId: string): number | undefined =>
          summary.families.find((item) => item.familyId === familyId)?.actualAmountCents;

        expect(actualOf('fam-1')).toBe(245999);
        expect(actualOf('fam-2')).toBe(1234);
        expect(actualOf('fam-3')).toBe(9630);
        expect(actualOf('fam-saving')).toBe(50777);
        expect(summary.incomePlannedCents).toBe(250000);
        expect(summary.expensePlannedCents).toBe(150000);
        expect(summary.savingPlannedCents).toBe(40001);
        expect(summary.unallocatedCents).toBe(59999);
        expect(summary.openingBalanceCents).toBe(0);
        expect(summary.budgetedClosingBalanceCents).toBe(59999);
        expect(summary.actualClosingBalanceCents).toBe(184358);
      });
    });
  });
});

describe('Budget Service — régularité et reste à dépenser', () => {
  const CURRENT = '2027-03';
  const PAST = '2027-02';
  const FUTURE = '2027-04';

  let service: BudgetService;
  let categoryService: CategoryService;
  let transactionService: TransactionService;
  let monthContext: MonthContextService;

  beforeEach(() => {
    // Date figée avant la première injection : MonthContextService la lit une seule fois, à sa construction.
    // Aucun mock de transaction n'existe en 2027 : les réels sont ceux que chaque test ajoute.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2027, 2, 15));
    categoryService = TestBed.inject(CategoryService);
    transactionService = TestBed.inject(TransactionService);
    monthContext = TestBed.inject(MonthContextService);
    service = TestBed.inject(BudgetService);
    monthContext.setMonth(CURRENT);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const findFamily = (familyId: string): BudgetFamilySummary => {
    const family = service.monthSummary().families.find((item) => item.familyId === familyId);
    if (!family) {
      throw new Error(`Missing family ${familyId}`);
    }
    return family;
  };

  const findCategory = (categoryId: string): BudgetCategorySummary => {
    const category = service
      .monthSummary()
      .families.flatMap((family) => family.categories)
      .find((item) => item.categoryId === categoryId);
    if (!category) {
      throw new Error(`Missing category ${categoryId}`);
    }
    return category;
  };

  const addExpenseFamily = (id: string): void => {
    categoryService.addFamily({ id, name: id, type: 'expense', color: '#000000' });
  };

  const addCategory = (id: string, familyId: string, regularity?: CategoryRegularity): void => {
    categoryService.addCategory({ id, name: id, familyId, icon: '', regularity });
  };

  const plan = (categoryId: string, amountCents: number, monthKey = CURRENT): void => {
    service.setPlannedAmount(monthKey, categoryId, amountCents);
  };

  const pay = (categoryId: string, amountCents: number, monthKey = CURRENT): Transaction => {
    const category = categoryService.categories().find((item) => item.id === categoryId);
    if (!category) {
      throw new Error(`Missing category ${categoryId}`);
    }
    const input: TransactionInput = {
      label: 'Test',
      familyId: category.familyId,
      categoryId,
      date: `${monthKey}-10`,
      amountCents,
    };
    // Même chemin que l'application : précontrôle, puis ajout.
    service.assertTransactionAddable(input);
    return transactionService.add(input);
  };

  it('contrôle le mois système, sans dépendre de la date d’exécution', () => {
    expect(monthContext.systemMonthKey).toBe(CURRENT);
  });

  it('range Loyer, Internet et Électricité en charges fixes, pas Courses ni Carburant', () => {
    expect(
      ['cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6'].map((id) => findCategory(id).isFixed),
    ).toEqual([true, true, true, false, false]);
  });

  describe('jeu de cas de référence : 1 400 € de dépenses prévues', () => {
    const ALL_PAID = {
      'cat-2': 75000,
      'cat-4': 9500,
      'cat-netflix': 1500,
      'cat-5': 38000,
      'cat-sorties': 12000,
    };
    const ELECTRICITY_60 = { ...ALL_PAID, 'cat-4': 6000 };
    const NETFLIX_NEVER_ENTERED = {
      'cat-2': 75000,
      'cat-4': 9500,
      'cat-5': 38000,
      'cat-sorties': 12000,
    };

    const prepareMonth = (monthKey: string): void => {
      service.openMonth(monthKey);
      addCategory('cat-netflix', 'fam-2', 'fixed');
      addCategory('cat-sorties', 'fam-3', 'everyday');
      plan('cat-2', 75000, monthKey);
      plan('cat-4', 8000, monthKey);
      plan('cat-netflix', 1500, monthKey);
      plan('cat-5', 40000, monthKey);
      plan('cat-sorties', 15500, monthKey);
    };

    it.each<{
      name: string;
      monthKey: string;
      payments: Record<string, number>;
      actual: number;
      reserved: number;
      remaining: number;
    }>([
      {
        name: '1. rien de saisi',
        monthKey: CURRENT,
        payments: {},
        actual: 0,
        reserved: 84500,
        remaining: 55500,
      },
      {
        name: '2. loyer payé',
        monthKey: CURRENT,
        payments: { 'cat-2': 75000 },
        actual: 75000,
        reserved: 9500,
        remaining: 55500,
      },
      {
        name: '3. loyer et courses',
        monthKey: CURRENT,
        payments: { 'cat-2': 75000, 'cat-5': 20000 },
        actual: 95000,
        reserved: 9500,
        remaining: 35500,
      },
      {
        name: '4. tout saisi, électricité 95 €',
        monthKey: CURRENT,
        payments: ALL_PAID,
        actual: 136000,
        reserved: 0,
        remaining: 4000,
      },
      {
        name: '5. tout saisi, électricité 60 €',
        monthKey: CURRENT,
        payments: ELECTRICITY_60,
        actual: 132500,
        reserved: 2000,
        remaining: 5500,
      },
      {
        name: '6. électricité 60 €, mois passé',
        monthKey: PAST,
        payments: ELECTRICITY_60,
        actual: 132500,
        reserved: 0,
        remaining: 7500,
      },
      {
        name: '7. Netflix jamais saisi',
        monthKey: CURRENT,
        payments: NETFLIX_NEVER_ENTERED,
        actual: 134500,
        reserved: 1500,
        remaining: 4000,
      },
      {
        name: '8. Netflix jamais saisi, mois passé',
        monthKey: PAST,
        payments: NETFLIX_NEVER_ENTERED,
        actual: 134500,
        reserved: 0,
        remaining: 5500,
      },
    ])('$name', ({ monthKey, payments, actual, reserved, remaining }) => {
      prepareMonth(monthKey);
      for (const [categoryId, amountCents] of Object.entries(payments)) {
        pay(categoryId, amountCents, monthKey);
      }
      monthContext.setMonth(monthKey);

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({
          expensePlannedCents: 140000,
          expenseActualCents: actual,
          reservedFixedCents: reserved,
          remainingToSpendCents: remaining,
        }),
      );
    });
  });

  describe('réserve et reste à dépenser : autres cas', () => {
    it('traite un mois futur comme le mois courant', () => {
      plan('cat-2', 75000, FUTURE);
      monthContext.setMonth(FUTURE);

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ reservedFixedCents: 75000, remainingToSpendCents: 0 }),
      );
    });

    it('déduit les paiements successifs d’une charge fixe, sans jamais réserver en négatif', () => {
      plan('cat-2', 75000);
      pay('cat-2', 30000);
      pay('cat-2', 20000);

      expect(findCategory('cat-2').reservedFixedCents).toBe(25000);

      pay('cat-2', 40000);

      expect(findCategory('cat-2').reservedFixedCents).toBe(0);
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ reservedFixedCents: 0, remainingToSpendCents: -15000 }),
      );
    });

    it('ne réserve rien pour une charge fixe sans prévu ni réel', () => {
      expect(findCategory('cat-2')).toEqual(
        expect.objectContaining({ isFixed: true, reservedFixedCents: 0 }),
      );
      expect(service.monthSummary().remainingToSpendCents).toBe(0);
    });

    it('compte le réel d’une charge fixe sans prévu, sans rien réserver', () => {
      pay('cat-2', 5000);

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({
          reservedFixedCents: 0,
          expenseActualCents: 5000,
          remainingToSpendCents: -5000,
        }),
      );
    });

    it('ne réserve rien sur un mois non préparé sans prévu, puis réserve après préparation', () => {
      expect(service.isMonthOpened(CURRENT)).toBe(false);
      expect(service.monthSummary().reservedFixedCents).toBe(0);

      service.openMonth(CURRENT);

      expect(service.monthSummary().reservedFixedCents).toBe(85000);
    });

    it('traite une catégorie sans régularité comme courante', () => {
      addCategory('cat-sans-regularite', 'fam-3');
      plan('cat-sans-regularite', 10000);

      expect(findCategory('cat-sans-regularite')).toEqual(
        expect.objectContaining({ isFixed: false, reservedFixedCents: 0 }),
      );
      expect(findFamily('fam-3').nonFixedPlannedCents).toBe(10000);
    });

    it.each([
      { familyType: 'income', familyId: 'fam-1' },
      { familyType: 'saving', familyId: 'fam-4' },
    ])('ignore la régularité fixed dans une famille $familyType', ({ familyId }) => {
      addCategory('cat-fixe-hors-depense', familyId, 'fixed');
      plan('cat-fixe-hors-depense', 10000);

      expect(findCategory('cat-fixe-hors-depense')).toEqual(
        expect.objectContaining({ isFixed: false, reservedFixedCents: 0 }),
      );
      expect(findFamily(familyId)).toEqual(
        expect.objectContaining({
          reservedFixedCents: 0,
          nonFixedPlannedCents: 10000,
          isFullyFixed: false,
        }),
      );
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ reservedFixedCents: 0, remainingToSpendCents: 0 }),
      );
    });

    it('ne compense pas une charge dépassée avec une charge non payée de la même famille', () => {
      plan('cat-2', 75000);
      plan('cat-4', 8000);
      pay('cat-4', 9000);

      // Depuis les totaux de la famille (83 000 − 9 000), la réserve vaudrait 74 000.
      expect(findFamily('fam-2').reservedFixedCents).toBe(75000);
    });

    it('peut rendre le reste à dépenser négatif', () => {
      plan('cat-2', 75000);
      plan('cat-5', 10000);
      pay('cat-5', 30000);

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({
          expensePlannedCents: 85000,
          reservedFixedCents: 75000,
          expenseActualCents: 30000,
          remainingToSpendCents: -20000,
        }),
      );
    });

    it('reste exact près du maximum en soustrayant la réserve avant le réel', () => {
      plan('cat-2', Number.MAX_SAFE_INTEGER);
      pay('cat-5', Number.MAX_SAFE_INTEGER - 1);

      // `prévu − (réserve + réel)` arrondirait la somme et perdrait un centime.
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({
          reservedFixedCents: Number.MAX_SAFE_INTEGER,
          remainingToSpendCents: -(Number.MAX_SAFE_INTEGER - 1),
        }),
      );
    });

    it('reste exact près du maximum avec une charge partiellement payée', () => {
      plan('cat-2', Number.MAX_SAFE_INTEGER);
      pay('cat-2', 1);

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({
          reservedFixedCents: Number.MAX_SAFE_INTEGER - 1,
          remainingToSpendCents: 0,
        }),
      );
    });
  });

  describe('familles', () => {
    it('calcule la part non fixe d’une famille mixte sans la part fixe', () => {
      addExpenseFamily('fam-mixte');
      addCategory('cat-mixte-fixe', 'fam-mixte', 'fixed');
      addCategory('cat-mixte-courante', 'fam-mixte', 'everyday');
      plan('cat-mixte-fixe', 50000);
      plan('cat-mixte-courante', 20000);
      pay('cat-mixte-fixe', 45000);
      pay('cat-mixte-courante', 12000);

      expect(findFamily('fam-mixte')).toEqual(
        expect.objectContaining({
          plannedAmountCents: 70000,
          actualAmountCents: 57000,
          nonFixedPlannedCents: 20000,
          nonFixedActualCents: 12000,
          reservedFixedCents: 5000,
          isFullyFixed: false,
        }),
      );
    });

    it('met la part non fixe d’une famille entièrement fixe à zéro', () => {
      plan('cat-2', 75000);
      plan('cat-3', 3999);
      plan('cat-4', 8000);
      pay('cat-2', 75000);
      pay('cat-4', 6000);

      expect(findFamily('fam-2')).toEqual(
        expect.objectContaining({
          nonFixedPlannedCents: 0,
          nonFixedActualCents: 0,
          reservedFixedCents: 5999,
          isFullyFixed: true,
        }),
      );
    });

    it('ne déclare pas entièrement fixe une famille sans catégorie', () => {
      addExpenseFamily('fam-vide');

      for (const familyId of ['fam-vide', 'fam-4']) {
        expect(findFamily(familyId)).toEqual(
          expect.objectContaining({ isFullyFixed: false, reservedFixedCents: 0 }),
        );
      }
    });

    it('réserve le loyer non payé même quand l’électricité dépasse : engagé 880 € pour 830 € prévus', () => {
      addExpenseFamily('fam-logement');
      addCategory('cat-logement-loyer', 'fam-logement', 'fixed');
      addCategory('cat-logement-electricite', 'fam-logement', 'fixed');
      plan('cat-logement-loyer', 75000);
      plan('cat-logement-electricite', 8000);
      pay('cat-logement-electricite', 13000);

      const family = findFamily('fam-logement');

      expect(family).toEqual(
        expect.objectContaining({
          plannedAmountCents: 83000,
          actualAmountCents: 13000,
          reservedFixedCents: 75000,
        }),
      );
      expect(family.actualAmountCents + family.reservedFixedCents).toBe(88000);
    });

    it('compte dans la part non fixe ce qui reste d’une catégorie fixe supprimée', () => {
      plan('cat-2', 75000);
      plan('cat-4', 8000);
      pay('cat-2', 30000);

      categoryService.deleteCategory('cat-2');

      expect(findFamily('fam-2')).toEqual(
        expect.objectContaining({
          nonFixedPlannedCents: 75000,
          nonFixedActualCents: 30000,
          reservedFixedCents: 8000,
          isFullyFixed: true,
        }),
      );
      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ expenseActualCents: 30000, remainingToSpendCents: 45000 }),
      );
    });
  });

  describe('changements après saisie', () => {
    it('conserve la régularité quand le type de la famille change, sans effet hors dépenses', () => {
      plan('cat-2', 75000);
      pay('cat-2', 5000);

      categoryService.updateFamily('fam-2', { name: 'Charges fixes', type: 'income' });

      expect(categoryService.categories().find((item) => item.id === 'cat-2')?.regularity).toBe(
        'fixed',
      );
      expect(findCategory('cat-2')).toEqual(
        expect.objectContaining({ isFixed: false, reservedFixedCents: 0 }),
      );
      // La transaction garde son type `expense` : elle reste une dépense réelle du mois.
      expect(service.monthSummary().expenseActualCents).toBe(5000);

      categoryService.updateFamily('fam-2', { name: 'Charges fixes', type: 'expense' });

      expect(findCategory('cat-2')).toEqual(
        expect.objectContaining({ isFixed: true, reservedFixedCents: 70000 }),
      );
    });

    it('garde dans les dépenses réelles les transactions d’une famille supprimée', () => {
      pay('cat-5', 5000);

      categoryService.deleteFamily('fam-3');

      expect(service.monthSummary()).toEqual(
        expect.objectContaining({ expenseActualCents: 5000, remainingToSpendCents: -5000 }),
      );
    });

    it('garde fixe une catégorie renommée', () => {
      categoryService.updateCategory('cat-2', { name: 'Loyer appartement' });

      expect(findCategory('cat-2').isFixed).toBe(true);
    });

    it('rétablit la réserve quand le paiement d’une charge est supprimé', () => {
      plan('cat-2', 75000);
      const payment = pay('cat-2', 75000);
      expect(service.monthSummary().reservedFixedCents).toBe(0);

      transactionService.remove(payment.id);

      expect(service.monthSummary().reservedFixedCents).toBe(75000);
    });

    it('recalcule la réserve en passant du mois courant au mois passé puis en revenant', () => {
      plan('cat-2', 75000);
      plan('cat-2', 75000, PAST);
      expect(service.monthSummary().reservedFixedCents).toBe(75000);

      monthContext.setMonth(PAST);
      expect(service.monthSummary().reservedFixedCents).toBe(0);

      monthContext.setMonth(CURRENT);
      expect(service.monthSummary().reservedFixedCents).toBe(75000);
    });
  });
});
