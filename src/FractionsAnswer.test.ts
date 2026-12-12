import { Fraction } from './Fraction';
import {
  advance,
  assertValidFraction,
  defaultMaxDecimalDigits,
  expectedNumberAnswer,
  hasSeparatorSlot,
  isComplete,
  nextExpectedKey,
  resolveSlots,
  toScaled,
} from './FractionAnswer';
import type { NumberProgress } from './FractionAnswer';

const START: NumberProgress = { visibleDigits: 0, separatorVisible: false };

/** Type the complete answer by following nextExpectedKey, return the typed text */
function typeAnswer(
  fraction: Fraction,
  representation: 'decimal' | 'percentage',
  separator: ',' | '.' = ',',
): string {
  const answer = expectedNumberAnswer(fraction, representation);
  let progress = START;
  let typed = '';
  while (!isComplete(answer, progress)) {
    const key = nextExpectedKey(answer, progress, separator);
    if (key === null) throw new Error('no key although not complete');
    const next = advance(answer, progress, key, separator);
    if (next === null) throw new Error(`key ${key} not accepted`);
    typed += key;
    progress = next;
  }
  return typed;
}

test('assertValidFraction - valid fractions', () => {
  expect(() => assertValidFraction(new Fraction(1, 3))).not.toThrow();
  expect(() => assertValidFraction(new Fraction(0, 5))).not.toThrow();
  expect(() => assertValidFraction(new Fraction(5, 4))).not.toThrow();
});

test('assertValidFraction - denumerator 0', () => {
  expect(() => assertValidFraction(new Fraction(1, 0))).toThrow(RangeError);
});

test('assertValidFraction - negative denumerator', () => {
  expect(() => assertValidFraction(new Fraction(1, -2))).toThrow(RangeError);
});

test('assertValidFraction - negative numerator', () => {
  expect(() => assertValidFraction(new Fraction(-1, 2))).toThrow(RangeError);
});

test('assertValidFraction - non-integer numerator', () => {
  expect(() => assertValidFraction(new Fraction(1.5, 2))).toThrow(RangeError);
});

test('assertValidFraction - non-integer denumerator', () => {
  expect(() => assertValidFraction(new Fraction(1, 2.5))).toThrow(RangeError);
});

test('default max decimal digits', () => {
  expect(defaultMaxDecimalDigits('decimal')).toBe(3);
  expect(defaultMaxDecimalDigits('percentage')).toBe(1);
});

test('toScaled - rounds half up', () => {
  expect(toScaled(new Fraction(1, 3), 3)).toBe(333);
  expect(toScaled(new Fraction(2, 3), 3)).toBe(667);
  expect(toScaled(new Fraction(1, 2), 0)).toBe(1);
  expect(toScaled(new Fraction(499, 1000), 0)).toBe(0);
});

test('toScaled - exact value', () => {
  expect(toScaled(new Fraction(1, 8), 3)).toBe(125);
  expect(toScaled(new Fraction(5, 4), 2)).toBe(125);
});

test('toScaled - half rounds up, not to even', () => {
  expect(toScaled(new Fraction(1, 2000), 3)).toBe(1);
  expect(toScaled(new Fraction(3, 2), 0)).toBe(2);
});

test('toScaled - invalid fraction', () => {
  expect(() => toScaled(new Fraction(1, 0), 3)).toThrow(RangeError);
});

test('toScaled - invalid scale exponent', () => {
  expect(() => toScaled(new Fraction(1, 2), -1)).toThrow(RangeError);
  expect(() => toScaled(new Fraction(1, 2), 1.5)).toThrow(RangeError);
});

test('expected answer decimal - 1/3', () => {
  expect(expectedNumberAnswer(new Fraction(1, 3), 'decimal')).toEqual({
    scaledValue: 333,
    scaleExponent: 3,
  });
});

test('expected answer decimal - 2/3 rounds up', () => {
  expect(expectedNumberAnswer(new Fraction(2, 3), 'decimal')).toEqual({
    scaledValue: 667,
    scaleExponent: 3,
  });
});

test('expected answer decimal - trailing zeros are stripped', () => {
  expect(expectedNumberAnswer(new Fraction(1, 2), 'decimal')).toEqual({
    scaledValue: 5,
    scaleExponent: 1,
  });
});

test('expected answer decimal - leading zero after the separator', () => {
  expect(expectedNumberAnswer(new Fraction(1, 20), 'decimal')).toEqual({
    scaledValue: 5,
    scaleExponent: 2,
  });
});

test('expected answer decimal - bigger than 1', () => {
  expect(expectedNumberAnswer(new Fraction(5, 4), 'decimal')).toEqual({
    scaledValue: 125,
    scaleExponent: 2,
  });
});

test('expected answer decimal - integer result', () => {
  expect(expectedNumberAnswer(new Fraction(10, 1), 'decimal')).toEqual({
    scaledValue: 10,
    scaleExponent: 0,
  });
});

test('expected answer decimal - rounds to zero', () => {
  expect(expectedNumberAnswer(new Fraction(1, 5000), 'decimal')).toEqual({
    scaledValue: 0,
    scaleExponent: 0,
  });
});

test('expected answer decimal - 0/5', () => {
  expect(expectedNumberAnswer(new Fraction(0, 5), 'decimal')).toEqual({
    scaledValue: 0,
    scaleExponent: 0,
  });
});

test('expected answer percentage - 1/3', () => {
  expect(expectedNumberAnswer(new Fraction(1, 3), 'percentage')).toEqual({
    scaledValue: 333,
    scaleExponent: 1,
  });
});

test('expected answer percentage - 2/3 rounds up', () => {
  expect(expectedNumberAnswer(new Fraction(2, 3), 'percentage')).toEqual({
    scaledValue: 667,
    scaleExponent: 1,
  });
});

test('expected answer percentage - no decimals, trailing zero kept in integer', () => {
  expect(expectedNumberAnswer(new Fraction(1, 2), 'percentage')).toEqual({
    scaledValue: 50,
    scaleExponent: 0,
  });
});

test('expected answer percentage - bigger than 100%', () => {
  expect(expectedNumberAnswer(new Fraction(5, 4), 'percentage')).toEqual({
    scaledValue: 125,
    scaleExponent: 0,
  });
});

test('expected answer percentage - one decimal', () => {
  expect(expectedNumberAnswer(new Fraction(1, 8), 'percentage')).toEqual({
    scaledValue: 125,
    scaleExponent: 1,
  });
});

test('expected answer percentage - rounds to a tenth of a percent', () => {
  expect(expectedNumberAnswer(new Fraction(1, 2000), 'percentage')).toEqual({
    scaledValue: 1,
    scaleExponent: 1,
  });
});

test('expected answer percentage - 0/5', () => {
  expect(expectedNumberAnswer(new Fraction(0, 5), 'percentage')).toEqual({
    scaledValue: 0,
    scaleExponent: 0,
  });
});

test('expected answer percentage - two decimals', () => {
  expect(expectedNumberAnswer(new Fraction(1, 3), 'percentage', 2)).toEqual({
    scaledValue: 3333,
    scaleExponent: 2,
  });
});

test('expected answer percentage - zero decimals', () => {
  expect(expectedNumberAnswer(new Fraction(1, 3), 'percentage', 0)).toEqual({
    scaledValue: 33,
    scaleExponent: 0,
  });
});

test('expected answer decimal - two decimals', () => {
  expect(expectedNumberAnswer(new Fraction(2, 3), 'decimal', 2)).toEqual({
    scaledValue: 67,
    scaleExponent: 2,
  });
});

test('expected answer decimal - zero decimals', () => {
  expect(expectedNumberAnswer(new Fraction(1, 2), 'decimal', 0)).toEqual({
    scaledValue: 1,
    scaleExponent: 0,
  });
});

test('expected answer decimal - five decimals, stripped to four', () => {
  expect(expectedNumberAnswer(new Fraction(1, 16), 'decimal', 5)).toEqual({
    scaledValue: 625,
    scaleExponent: 4,
  });
});

test('expected answer - invalid maximum number of decimals', () => {
  expect(() => expectedNumberAnswer(new Fraction(1, 2), 'decimal', -1)).toThrow(
    RangeError,
  );
  expect(() =>
    expectedNumberAnswer(new Fraction(1, 2), 'decimal', 1.5),
  ).toThrow(RangeError);
});

test('expected answer - invalid fraction', () => {
  expect(() => expectedNumberAnswer(new Fraction(1, 0), 'decimal')).toThrow(
    RangeError,
  );
});

test('resolve slots - from the answer', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(resolveSlots(answer, -1, -1)).toEqual({ integer: 1, decimal: 3 });
});

test('resolve slots - more slots than the answer needs', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 2), 'decimal');
  expect(resolveSlots(answer, 3, 3)).toEqual({ integer: 3, decimal: 3 });
});

test('resolve slots - fewer slots than the answer needs uses the answer', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(resolveSlots(answer, 0, 2)).toEqual({ integer: 1, decimal: 3 });
});

test('resolve slots - answer without decimals', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 2), 'percentage');
  expect(resolveSlots(answer, -1, -1)).toEqual({ integer: 2, decimal: 0 });
});

test('has separator slot - only if both counts are > 0', () => {
  expect(hasSeparatorSlot({ integer: 1, decimal: 3 })).toBe(true);
  expect(hasSeparatorSlot({ integer: 2, decimal: 0 })).toBe(false);
  expect(hasSeparatorSlot({ integer: 0, decimal: 2 })).toBe(false);
});

test('has separator slot - percentage with reserved decimal slot', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 2), 'percentage');
  expect(hasSeparatorSlot(resolveSlots(answer, -1, -1))).toBe(false);
  expect(hasSeparatorSlot(resolveSlots(answer, -1, 1))).toBe(true);
});

test('is complete - nothing typed', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(isComplete(answer, START)).toBe(false);
});

test('is complete - separator missing', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    isComplete(answer, { visibleDigits: 4, separatorVisible: false }),
  ).toBe(false);
});

test('is complete - decimals missing', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(isComplete(answer, { visibleDigits: 2, separatorVisible: true })).toBe(
    false,
  );
});

test('is complete - everything typed', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(isComplete(answer, { visibleDigits: 4, separatorVisible: true })).toBe(
    true,
  );
});

test('is complete - no decimals, no separator needed', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 2), 'percentage');
  expect(
    isComplete(answer, { visibleDigits: 2, separatorVisible: false }),
  ).toBe(true);
});

test('next expected key - digits, separator and decimals in order', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(nextExpectedKey(answer, START, ',')).toBe('0');
  expect(
    nextExpectedKey(answer, { visibleDigits: 1, separatorVisible: false }, ','),
  ).toBe(',');
  expect(
    nextExpectedKey(answer, { visibleDigits: 1, separatorVisible: true }, ','),
  ).toBe('3');
});

test('next expected key - point as separator', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    nextExpectedKey(answer, { visibleDigits: 1, separatorVisible: false }, '.'),
  ).toBe('.');
});

test('next expected key - complete', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    nextExpectedKey(answer, { visibleDigits: 4, separatorVisible: true }, ','),
  ).toBeNull();
});

test('next expected key - leading zero after the separator is asked for', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 20), 'decimal');
  expect(
    nextExpectedKey(answer, { visibleDigits: 1, separatorVisible: true }, ','),
  ).toBe('0');
  expect(
    nextExpectedKey(answer, { visibleDigits: 2, separatorVisible: true }, ','),
  ).toBe('5');
});

test('advance - correct digit', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(advance(answer, START, '0', ',')).toEqual({
    visibleDigits: 1,
    separatorVisible: false,
  });
});

test('advance - wrong digit', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(advance(answer, START, '1', ',')).toBeNull();
});

test('advance - separator too early', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(advance(answer, START, ',', ',')).toBeNull();
});

test('advance - correct separator', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    advance(answer, { visibleDigits: 1, separatorVisible: false }, ',', ','),
  ).toEqual({ visibleDigits: 1, separatorVisible: true });
});

test('advance - digit instead of separator', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    advance(answer, { visibleDigits: 1, separatorVisible: false }, '3', ','),
  ).toBeNull();
});

test('advance - wrong separator character', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  expect(
    advance(answer, { visibleDigits: 1, separatorVisible: false }, '.', ','),
  ).toBeNull();
});

test('advance - nothing accepted when complete', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 3), 'decimal');
  const complete = { visibleDigits: 4, separatorVisible: true };
  expect(advance(answer, complete, '0', ',')).toBeNull();
  expect(advance(answer, complete, ',', ',')).toBeNull();
});

test('advance - no separator accepted for an answer without decimals', () => {
  const answer = expectedNumberAnswer(new Fraction(1, 2), 'percentage');
  expect(
    advance(answer, { visibleDigits: 2, separatorVisible: false }, ',', ','),
  ).toBeNull();
});

test('typing - decimal 1/3', () => {
  expect(typeAnswer(new Fraction(1, 3), 'decimal')).toBe('0,333');
});

test('typing - decimal 1/20 includes the leading zero', () => {
  expect(typeAnswer(new Fraction(1, 20), 'decimal')).toBe('0,05');
});

test('typing - decimal 5/4', () => {
  expect(typeAnswer(new Fraction(5, 4), 'decimal')).toBe('1,25');
});

test('typing - decimal with point as separator', () => {
  expect(typeAnswer(new Fraction(1, 2), 'decimal', '.')).toBe('0.5');
});

test('typing - decimal integer result has no separator', () => {
  expect(typeAnswer(new Fraction(10, 1), 'decimal')).toBe('10');
});

test('typing - percentage 1/3', () => {
  expect(typeAnswer(new Fraction(1, 3), 'percentage')).toBe('33,3');
});

test('typing - percentage 2/3', () => {
  expect(typeAnswer(new Fraction(2, 3), 'percentage')).toBe('66,7');
});

test('typing - percentage 1/2 has no separator and no trailing zero', () => {
  expect(typeAnswer(new Fraction(1, 2), 'percentage')).toBe('50');
});

test('typing - percentage 5/4', () => {
  expect(typeAnswer(new Fraction(5, 4), 'percentage')).toBe('125');
});

test('typing - zero', () => {
  expect(typeAnswer(new Fraction(0, 5), 'percentage')).toBe('0');
  expect(typeAnswer(new Fraction(1, 5000), 'decimal')).toBe('0');
});
