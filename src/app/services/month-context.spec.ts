import { vi } from 'vitest';
import { MonthContextService } from './month-context';

describe('MonthContextService', () => {
  it('provides a valid initial month key on instantiation', () => {
    const service = new MonthContextService();
    const monthKey = service.monthKey();

    expect(typeof monthKey).toBe('string');
    expect(monthKey.match(/^\d{4}-(0[1-9]|1[0-2])$/)).toBeTruthy();
  });

  it('returns the same initial value across instances', () => {
    const first = new MonthContextService();
    const second = new MonthContextService();

    expect(first.monthKey()).toBe(second.monthKey());
  });

  it('updates monthKey when setMonth is called with a valid value', () => {
    const service = new MonthContextService();

    service.setMonth('2026-03');

    expect(service.monthKey()).toBe('2026-03');
  });

  it('rejects invalid month keys and preserves the previous value', () => {
    const service = new MonthContextService();
    const initialMonth = service.monthKey();

    expect(() => service.setMonth('2026-13')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);

    expect(() => service.setMonth('2026-00')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);

    expect(() => service.setMonth('2026-1')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);

    expect(() => service.setMonth('26-10')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);

    expect(() => service.setMonth('2026/10')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);

    expect(() => service.setMonth('')).toThrow();
    expect(service.monthKey()).toBe(initialMonth);
  });

  it('accepts valid month keys in different months', () => {
    const service = new MonthContextService();
    const initialMonth = service.monthKey();

    service.setMonth('2026-01');
    expect(service.monthKey()).toBe('2026-01');

    service.setMonth('2026-12');
    expect(service.monthKey()).toBe('2026-12');

    service.setMonth(initialMonth);
    expect(service.monthKey()).toBe(initialMonth);
  });

  it('maintains immutability via asReadonly', () => {
    const service = new MonthContextService();

    // Fonction jamais appelée : elle prouve l'erreur de compilation sans lever d'exception à l'exécution.
    const attemptWrite = (): void => {
      // @ts-expect-error monthKey est en lecture seule
      service.monthKey.set('2026-05');
    };

    expect(attemptWrite).toBeTypeOf('function');
    expect('set' in service.monthKey).toBe(false);
  });

  it('shifts forward and backward by one month', () => {
    const service = new MonthContextService();
    service.setMonth('2026-05');

    service.shiftMonth(1);
    expect(service.monthKey()).toBe('2026-06');

    service.shiftMonth(-1);
    service.shiftMonth(-1);
    expect(service.monthKey()).toBe('2026-04');
  });

  it('crosses the year boundary forward', () => {
    const service = new MonthContextService();
    service.setMonth('2026-12');

    service.shiftMonth(1);

    expect(service.monthKey()).toBe('2027-01');
  });

  it('exposes the next system month independently of the selected month', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 16));

    try {
      const service = new MonthContextService();
      service.setMonth('2035-02');

      expect(service.systemMonthKey).toBe('2026-12');
      expect(service.nextSystemMonthKey).toBe('2027-01');
      expect(service.monthKey()).toBe('2035-02');
    } finally {
      vi.useRealTimers();
    }
  });

  it('exposes the system day and month length, independently of the selected month', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2028, 1, 10));

    try {
      const service = new MonthContextService();
      service.setMonth('2035-01');

      expect(service.systemMonthKey).toBe('2028-02');
      expect(service.systemDay).toBe(10);
      expect(service.systemMonthDayCount).toBe(29);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the system month and day of the same instant once created', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));

    try {
      const service = new MonthContextService();
      vi.setSystemTime(new Date(2027, 0, 1));

      expect(service.systemMonthKey).toBe('2026-12');
      expect(service.systemDay).toBe(31);
      expect(service.systemMonthDayCount).toBe(31);
    } finally {
      vi.useRealTimers();
    }
  });

  it('crosses the year boundary backward', () => {
    const service = new MonthContextService();
    service.setMonth('2026-01');

    service.shiftMonth(-1);

    expect(service.monthKey()).toBe('2025-12');
  });

  it('returns to the system month with resetToCurrentMonth', () => {
    const service = new MonthContextService();
    const initialMonth = service.monthKey();

    service.setMonth('2020-05');
    service.resetToCurrentMonth();

    expect(service.monthKey()).toBe(initialMonth);
  });

  it('tracks whether the displayed month is the system month', () => {
    const service = new MonthContextService();
    expect(service.isCurrentMonth()).toBe(true);

    service.shiftMonth(1);
    expect(service.isCurrentMonth()).toBe(false);

    service.resetToCurrentMonth();
    expect(service.isCurrentMonth()).toBe(true);
  });
});
