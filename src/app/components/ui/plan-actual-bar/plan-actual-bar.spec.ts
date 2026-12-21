import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  getPlanActualGeometry,
  PlanActualAmounts,
  PlanActualBar,
  PlanActualTone,
} from './plan-actual-bar';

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

describe('PlanActualBar', () => {
  let fixture: ComponentFixture<PlanActualBar>;
  const tones: PlanActualTone[] = ['ok', 'warn', 'over', 'neutral'];

  const host = (): HTMLElement => fixture.nativeElement;

  const query = (selector: string): HTMLElement => {
    const element = host().querySelector<HTMLElement>(selector);
    if (!element) {
      throw new Error(`Missing element: ${selector}`);
    }
    return element;
  };

  const setInputs = (inputs: Record<string, unknown>): void => {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  };

  const render = (inputs: Record<string, unknown> = {}): void =>
    setInputs({ plannedCents: 10000, actualCents: 6000, tone: 'ok', ...inputs });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanActualBar],
    }).compileComponents();

    fixture = TestBed.createComponent(PlanActualBar);
  });

  it('should render only the actual segment when nothing is reserved', () => {
    render();

    expect(host().querySelector('.reserved')).toBeNull();
    expect(query('.actual').classList.contains('before-reserved')).toBe(false);
    expect(query('.actual').style.width).toBe('60%');
  });

  it('should render the reserved segment after the actual one', () => {
    render({ plannedCents: 8000, actualCents: 6000, reservedCents: 2000 });

    expect(query('.actual').style.width).toBe('75%');
    expect(query('.actual').classList.contains('before-reserved')).toBe(true);
    expect(query('.actual').nextElementSibling).toBe(query('.reserved'));
    expect(query('.reserved').style.width).toBe('25%');
  });

  it('should place the planned marker on the scale', () => {
    render();

    expect(query('.planned').style.getPropertyValue('--planned-position')).toBe('100%');
  });

  it.each(tones)('should carry only the %s tone class', (tone) => {
    render({ tone });

    const carried = tones.filter((candidate) => query('.bar').classList.contains(candidate));
    expect(carried).toEqual([tone]);
  });

  it.each([undefined, ''])('should be decorative when ariaLabel is %j', (ariaLabel) => {
    render({ ariaLabel });

    expect(query('.bar').getAttribute('aria-hidden')).toBe('true');
    expect(query('.bar').hasAttribute('role')).toBe(false);
    expect(query('.bar').hasAttribute('aria-label')).toBe(false);
  });

  it('should be a named image when ariaLabel is given', () => {
    render({ ariaLabel: '62 % engagé' });

    expect(query('.bar').getAttribute('role')).toBe('img');
    expect(query('.bar').getAttribute('aria-label')).toBe('62 % engagé');
    expect(query('.bar').hasAttribute('aria-hidden')).toBe(false);
    expect(host().querySelector('[role="progressbar"]')).toBeNull();
  });

  it('should show nothing while nothing is planned and come back afterwards', () => {
    render({ plannedCents: 0 });

    expect(host().querySelector('.bar')).toBeNull();
    expect(host().style.display).toBe('none');

    setInputs({ plannedCents: 10000 });

    expect(query('.bar')).toBeTruthy();
    expect(host().style.display).toBe('');
  });
});
