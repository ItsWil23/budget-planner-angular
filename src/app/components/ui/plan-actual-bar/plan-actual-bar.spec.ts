import { getPlanActualGeometry, PlanActualAmounts } from './plan-actual-bar';

describe('getPlanActualGeometry', () => {
  // [cas, prévu, réel, réservé, % réel, % réservé, % trait]
  it.each([
    ['under the plan', 10000, 6000, 0, 60, 0, 100],
    ['exactly the plan', 10000, 10000, 0, 100, 0, 100],
    ['overrun', 10000, 13000, 0, 100, 0, 76.92],
    ['upcoming fixed charge', 75000, 0, 75000, 0, 100, 100],
    ['paid less than planned', 8000, 6000, 2000, 75, 25, 100],
    ['mixed family overrun', 83000, 13000, 75000, 14.77, 85.23, 94.32],
    ['income above plan', 200000, 220000, 0, 100, 0, 90.91],
  ])(
    'should place the segments and the marker for %s',
    (_case, plannedCents, actualCents, reservedCents, actual, reserved, planned) => {
      const geometry = getPlanActualGeometry({ plannedCents, actualCents, reservedCents });

      expect(geometry?.actualPercent).toBeCloseTo(actual, 2);
      expect(geometry?.reservedPercent).toBeCloseTo(reserved, 2);
      expect(geometry?.plannedPercent).toBeCloseTo(planned, 2);
    },
  );

  it('should return null when nothing is planned', () => {
    expect(getPlanActualGeometry({ plannedCents: 0, actualCents: 5000 })).toBeNull();
  });

  it('should treat an omitted reserved amount as 0', () => {
    expect(getPlanActualGeometry({ plannedCents: 10000, actualCents: 6000 })).toEqual({
      actualPercent: 60,
      reservedPercent: 0,
      plannedPercent: 100,
    });
  });

  const valid: PlanActualAmounts = { plannedCents: 10000, actualCents: 6000, reservedCents: 0 };

  it.each(['plannedCents', 'actualCents', 'reservedCents'] as const)(
    'should reject a non-integer or negative %s',
    (field) => {
      expect(() => getPlanActualGeometry({ ...valid, [field]: 1.5 })).toThrowError(
        `${field} must be an integer`,
      );
      expect(() => getPlanActualGeometry({ ...valid, [field]: -1 })).toThrowError(
        `${field} must be greater than or equal to 0`,
      );
    },
  );

  it('should reject an invalid amount even when nothing is planned', () => {
    expect(() =>
      getPlanActualGeometry({ plannedCents: 0, actualCents: 0, reservedCents: -1 }),
    ).toThrowError('reservedCents must be greater than or equal to 0');
  });
});
