import { TestBed } from '@angular/core/testing';
import { describe, it, expect, vi, afterEach } from 'vitest';
import type { TransactionInput } from '../models/transactions';
import { MOCK_TRANSACTIONS } from '../mocks/mock-transactions';
import { CategoryService } from './category';
import { TransactionService, todayLocalIsoDate } from './transaction';

describe('TransactionService', () => {
  let service: TransactionService;
  let addedTransaction: TransactionInput;

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    service = TestBed.inject(TransactionService);

    // Préparer une nouvelle transaction pour les tests d'ajout
    addedTransaction = {
      label: 'Test transaction',
      categoryId: 'cat-1',
      subcategoryId: 'sub-1',
      date: '2026-10-06',
      amountCents: 123,
    };
  });

  describe('Initial state', () => {
    it('should expose transactions signal with initial mock data', () => {
      const transactions = service.transactions();
      expect(transactions).toBeDefined();
      expect(transactions.length).toBe(MOCK_TRANSACTIONS.length);
      expect(transactions[0].id).toBe('tx-1');
      expect(transactions[0].label).toBe('Salaire mensuel');
      expect(transactions[2].amountCents).toBe(3999);
    });
  });

  describe('Transaction mutations', () => {
    it('should add a new transaction to the list', () => {
      const initialCount = service.transactions().length;

      const created = service.add(addedTransaction);

      expect(service.transactions().length).toBe(initialCount + 1);
      expect(service.transactions()[initialCount].id).toBe(created.id);
      expect(service.transactions()[initialCount].label).toBe('Test transaction');
      expect(service.transactions()[initialCount].amountCents).toBe(123);
      expect(service.presentationTransactions()[initialCount].amountEuros).toBe(1.23);
    });

    it('should append new transaction at the end', () => {
      const created = service.add(addedTransaction);

      const transactions = service.transactions();
      expect(transactions[transactions.length - 1].id).toBe(created.id);
    });

    it('should not mutate existing transactions when adding new ones', () => {
      const transactionsBefore = service.transactions();
      const initialFirstTransaction = transactionsBefore[0];

      service.add(addedTransaction);
      expect(transactionsBefore).toHaveLength(MOCK_TRANSACTIONS.length); // Vérifier que la liste initiale n'est pas mutée en place
      const transactionsAfter = service.transactions();

      expect(transactionsAfter).not.toBe(transactionsBefore); // Nouvelle référence du signal
      expect(transactionsAfter.length).toBe(MOCK_TRANSACTIONS.length + 1);
      expect(transactionsAfter[0]).toBe(initialFirstTransaction); // Même référence pour la première transaction
    });

    it('should maintain correct transaction count after multiple adds', () => {
      const initialCount = service.transactions().length;

      const first = service.add(addedTransaction);
      const second = service.add(addedTransaction);

      expect(service.transactions().length).toBe(initialCount + 2);
      expect(service.transactions()[initialCount].id).toBe(first.id);
      expect(service.transactions()[initialCount + 1].id).toBe(second.id);
      expect(first.id).not.toBe(second.id);
    });
  });

  describe('add()', () => {
    it('should generate a UUID id', () => {
      const created = service.add(addedTransaction);

      expect(created.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    it('should derive monthKey from date and set a valid ISO createdAt', () => {
      const created = service.add(addedTransaction);

      expect(created.monthKey).toBe('2026-10');
      expect(new Date(created.createdAt).toISOString()).toBe(created.createdAt);
    });

    it('should store only amountCents, never amountEuros', () => {
      const created = service.add(addedTransaction);

      expect(created.amountCents).toBe(123);
      expect(created).not.toHaveProperty('amountEuros');
      const stored = service.transactions().find((t) => t.id === created.id);
      expect(stored).toBeDefined();
      expect(stored).not.toHaveProperty('amountEuros');
    });

    it('should reject a date that is not in YYYY-MM-DD format', () => {
      const countBefore = service.transactions().length;

      expect(() => service.add({ ...addedTransaction, date: '06/10/2026' })).toThrow(
        'Invalid date format',
      );
      expect(() => service.add({ ...addedTransaction, date: '2026-10' })).toThrow(
        'Invalid date format',
      );
      expect(service.transactions().length).toBe(countBefore);
    });

    it.each([0, -1, 0.5, 1.23, Number.NaN, Number.MAX_SAFE_INTEGER + 1])(
      'should reject an amount that is not a positive safe integer in cents (%s)',
      (amountCents: number) => {
        const countBefore = service.transactions().length;

        expect(() => service.add({ ...addedTransaction, amountCents })).toThrow('Invalid amount');
        expect(service.transactions().length).toBe(countBefore);
      },
    );

    it.each([1, Number.MAX_SAFE_INTEGER])(
      'should accept the positive safe integer %s as cents',
      (amountCents: number) => {
        const created = service.add({ ...addedTransaction, amountCents });

        expect(created.amountCents).toBe(amountCents);
        expect(service.transactions().find((t) => t.id === created.id)?.amountCents).toBe(
          amountCents,
        );
      },
    );

    it('should preserve the date, label and type of the input', () => {
      const created = service.add(addedTransaction);

      expect(created).toEqual(
        expect.objectContaining({
          label: 'Test transaction',
          categoryId: 'cat-1',
          subcategoryId: 'sub-1',
          date: '2026-10-06',
          type: 'income',
        }),
      );
    });
  });

  describe('type dérivé et catégories', () => {
    it('déduit le type de la catégorie, même pour une dépense', () => {
      const created = service.add({
        ...addedTransaction,
        categoryId: 'cat-2',
        subcategoryId: 'sub-2',
      });

      expect(created.type).toBe('expense');
    });

    describe('catégorie de type saving', () => {
      const savingInput = (): TransactionInput => ({
        ...addedTransaction,
        categoryId: 'cat-saving',
        subcategoryId: 'sub-saving',
      });

      beforeEach(() => {
        const categoryService = TestBed.inject(CategoryService);
        categoryService.addCategory({
          id: 'cat-saving',
          name: 'Mise de côté',
          type: 'saving',
          color: '#2196F3',
        });
        categoryService.addSubcategory({
          id: 'sub-saving',
          name: 'Livret',
          categoryId: 'cat-saving',
          icon: '',
        });
      });

      it('dérive le type saving à l’ajout', () => {
        expect(service.add(savingInput()).type).toBe('saving');
      });

      it('dérive le type saving à la modification d’une dépense vers l’épargne', () => {
        const expense = service.add({
          ...addedTransaction,
          categoryId: 'cat-2',
          subcategoryId: 'sub-2',
        });

        const updated = service.update(expense.id, savingInput());

        expect(updated.type).toBe('saving');
        expect(service.transactions().find((item) => item.id === expense.id)?.type).toBe('saving');
      });
    });

    it('refuse une catégorie inconnue sans rien modifier', () => {
      const before = service.transactions();

      expect(() => service.add({ ...addedTransaction, categoryId: 'cat-x' })).toThrow(
        'Category not found',
      );
      expect(service.transactions()).toBe(before);
    });

    it.each([
      ['add', (input: TransactionInput) => service.add(input)],
      ['update', (input: TransactionInput) => service.update(MOCK_TRANSACTIONS[0].id, input)],
    ])('%s refuse une sous-catégorie d’une autre catégorie sans rien modifier', (_name, mutate) => {
      const before = service.transactions();

      expect(() => mutate({ ...addedTransaction, subcategoryId: 'sub-2' })).toThrow(
        'Subcategory not in category',
      );
      expect(service.transactions()).toBe(before);
    });
  });

  describe('update()', () => {
    it('garde id et createdAt, recalcule monthKey et type, et déplace la transaction de mois', () => {
      const original = service.transactions()[0];

      const updated = service.update(original.id, {
        ...addedTransaction,
        categoryId: 'cat-2',
        subcategoryId: 'sub-2',
        date: '2026-11-02',
      });

      expect(updated.id).toBe(original.id);
      expect(updated.createdAt).toBe(original.createdAt);
      expect(updated.monthKey).toBe('2026-11');
      expect(updated.type).toBe('expense');
      expect(service.transactions()[0]).toEqual(updated);
      expect(service.transactionsForMonth('2026-11').map((t) => t.id)).toContain(original.id);
    });

    it('lève une erreur si la transaction est introuvable', () => {
      expect(() => service.update('inconnu', addedTransaction)).toThrow('Transaction not found');
    });

    it('valide la saisie avant toute mutation', () => {
      const before = service.transactions();

      expect(() => service.update(before[0].id, { ...addedTransaction, amountCents: 0 })).toThrow(
        'Invalid amount',
      );
      expect(() =>
        service.update(before[0].id, { ...addedTransaction, date: '06/10/2026' }),
      ).toThrow('Invalid date format');
      expect(service.transactions()).toBe(before);
    });
  });

  describe('remove() et restore()', () => {
    it('restaure exactement la liste d’origine à la même position', () => {
      const before = service.transactions();
      const target = before[2];

      const removed = service.remove(target.id);
      expect(removed).toEqual({ transaction: target, index: 2 });
      expect(service.transactions()).toHaveLength(before.length - 1);

      service.restore(removed);
      expect(service.transactions()).toEqual(before);
    });

    it('refuse de restaurer une transaction dont l’id est déjà présent', () => {
      const removed = service.remove(service.transactions()[0].id);
      service.restore(removed);

      expect(() => service.restore(removed)).toThrow('Transaction already exists');
    });

    it('lève une erreur si la transaction à supprimer est introuvable', () => {
      const before = service.transactions();

      expect(() => service.remove('inconnu')).toThrow('Transaction not found');
      expect(service.transactions()).toBe(before);
    });
  });

  describe('transactionsForMonth()', () => {
    it('should return only the transactions of the requested month', () => {
      const expected = MOCK_TRANSACTIONS.filter((t) => t.monthKey === '2026-10');

      const october = service.transactionsForMonth('2026-10');

      expect(expected.length).toBeGreaterThan(0);
      expect(october.map((t) => t.id)).toEqual(expected.map((t) => t.id));
      expect(october.every((t) => t.monthKey === '2026-10')).toBe(true);
    });

    it('should return an empty list for a month without transactions', () => {
      expect(service.transactionsForMonth('2025-01')).toEqual([]);
    });

    it('should include a newly added transaction in its month only', () => {
      service.add({ ...addedTransaction, date: '2026-10-20' });

      expect(service.transactionsForMonth('2026-10')).toHaveLength(
        MOCK_TRANSACTIONS.filter((t) => t.monthKey === '2026-10').length + 1,
      );
      expect(service.transactionsForMonth('2026-11')).toHaveLength(
        MOCK_TRANSACTIONS.filter((t) => t.monthKey === '2026-11').length,
      );
    });

    it('should return amountEuros in the presentation', () => {
      const october = service.transactionsForMonth('2026-10');

      expect(october.every((t) => typeof t.amountEuros === 'number')).toBe(true);
    });
  });

  describe('todayLocalIsoDate()', () => {
    it('renvoie la date locale du jour, y compris tôt le matin, au format AAAA-MM-JJ', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 10, 18, 0, 30));

      expect(todayLocalIsoDate()).toBe('2026-11-18');
    });

    it('complète le mois et le jour sur deux chiffres', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 0, 5, 23, 59));

      expect(todayLocalIsoDate()).toBe('2026-01-05');
    });
  });

  describe('Mock data', () => {
    it.each(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'])(
      'should contain at least one income and one expense for %s',
      (monthKey: string) => {
        const monthTransactions = MOCK_TRANSACTIONS.filter((t) => t.monthKey === monthKey);

        expect(monthTransactions.some((t) => t.type === 'income')).toBe(true);
        expect(monthTransactions.some((t) => t.type === 'expense')).toBe(true);
      },
    );

    it('should keep monthKey consistent with date for every mock', () => {
      MOCK_TRANSACTIONS.forEach((t) => expect(t.monthKey).toBe(t.date.slice(0, 7)));
    });

    it('should store integer cent amounts for every mock', () => {
      MOCK_TRANSACTIONS.forEach((t) => expect(Number.isInteger(t.amountCents)).toBe(true));
    });

    it('should expose every transaction in presentationTransactions with amountEuros', () => {
      const presentation = service.presentationTransactions();

      expect(presentation).toHaveLength(MOCK_TRANSACTIONS.length);
      expect(presentation[0].amountEuros).toBe(2450);
    });
  });
});
