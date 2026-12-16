import { Fraction } from './Fraction';
import {
  determineRequiredDigitOrDecimalSeparator,
  digitsInScaledNumber,
} from './NumberHelperFunctions';

export type NumberRepresentation = 'decimal' | 'percentage';
export type DecimalSeparator = ',' | '.';

/**
 * Check that a fraction can be used to ask a decimal/percentage question.
 *
 * @param f - The fraction to check.
 * @throws {RangeError} If the numerator or denumerator is not an integer, the
 * numerator is negative, or the denumerator is not greater than 0.
 */
export function assertValidFraction(f: Fraction): void {
  if (!Number.isInteger(f.numerator) || !Number.isInteger(f.denominator)) {
    throw new RangeError(
      `Fraction ${f.numerator}/${f.denominator} must have integer parts`,
    );
  }
  if (f.numerator < 0) {
    throw new RangeError(
      `Fraction ${f.numerator}/${f.denominator}: negative numerator`,
    );
  }
  if (f.denominator <= 0) {
    throw new RangeError(
      `Fraction ${f.numerator}/${f.denominator}: denumerator must be > 0`,
    );
  }
}

/**
 * The default maximum number of decimals: three for a decimal number, one for
 * a percentage.
 *
 * @param representation - Decimal number or percentage.
 * @returns The default maximum number of decimals.
 */
export function defaultMaxDecimalDigits(
  representation: NumberRepresentation,
): number {
  return representation === 'decimal' ? 3 : 1;
}

/**
 * Value of the fraction as an integer scaled by a power of ten, rounded half
 * up. Calculated with integer arithmetic only, as
 * floor(n * 10^k / d + 1/2), to avoid floating point problems.
 *
 * @example
 * // toScaled(1/3, 3) = 333  toScaled(2/3, 3) = 667  toScaled(1/2, 0) = 1
 *
 * @param f - The fraction to convert.
 * @param scaleExponent - The power of ten (k) to scale with: 1 = tenths,
 * 2 = hundredths, 3 = thousandths, etc.
 * @returns The scaled and rounded value.
 * @throws {RangeError} If the fraction is invalid, see {@link assertValidFraction},
 * or scaleExponent is not an integer >= 0.
 */
export function toScaled(f: Fraction, scaleExponent: number): number {
  assertValidFraction(f);
  if (!Number.isInteger(scaleExponent) || scaleExponent < 0) {
    throw new RangeError(
      `scaleExponent (${scaleExponent}) must be an integer >= 0`,
    );
  }
  return Math.floor(
    (2 * f.numerator * 10 ** scaleExponent + f.denominator) /
      (2 * f.denominator),
  );
}

/**
 * The expected answer of a decimal/percentage question, as a scaled number:
 * the answer is `scaledValue / 10^scaleExponent`.
 */
export type NumberAnswer = {
  /** The answer multiplied by 10^scaleExponent, an integer >= 0. E.g. 5 for 0,05 */
  scaledValue: number;
  /**
   * The power of ten the answer is scaled with, the number of decimals:
   * 1 = tenths, 2 = hundredths, 3 = thousandths. 0 if the answer has no
   * decimals. Trailing zeros are stripped, so 0,5 has scaleExponent 1.
   */
  scaleExponent: number;
};

/**
 * Determine the expected answer, rounded half up to a maximum number of
 * decimals. Trailing zeros are stripped.
 *
 * @example
 * // decimal:    1/3 -> {333, 3}  1/2 -> {5, 1}   1/20 -> {5, 2}
 * // percentage: 1/3 -> {333, 1}  1/2 -> {50, 0}  5/4 -> {125, 0}
 * // decimal with 2 decimals: 1/3 -> {33, 2}
 * // percentage with 2 decimals: 1/3 -> {3333, 2}, which is 33,33 %
 *
 * @param f - The fraction to convert.
 * @param representation - Whether to give the answer as decimal number or percentage.
 * @param maxDecimalDigits - Maximum number of decimals, which is the
 * scaleExponent before trailing zeros are stripped. Default: three for a
 * decimal number, one for a percentage.
 * @returns The scaled answer.
 * @throws {RangeError} If the fraction is invalid, see {@link assertValidFraction},
 * or maxDecimalDigits is not an integer >= 0.
 */
export function expectedNumberAnswer(
  f: Fraction,
  representation: NumberRepresentation,
  maxDecimalDigits: number = defaultMaxDecimalDigits(representation),
): NumberAnswer {
  // A percentage is 100 times the fraction. The scaled value then has the
  // same scaleExponent for both representations.
  const value =
    representation === 'decimal'
      ? f
      : new Fraction(100 * f.numerator, f.denominator);
  let scaledValue = toScaled(value, maxDecimalDigits);
  let scaleExponent = maxDecimalDigits;
  while (scaleExponent > 0 && scaledValue % 10 === 0) {
    scaledValue /= 10;
    scaleExponent -= 1;
  }
  return { scaledValue, scaleExponent };
}

/** The number of digit slots in the answer box */
export type ResolvedSlots = { integer: number; decimal: number };

/**
 * Determine how many digit slots the answer box has. A slot count is never
 * smaller than the number of digits in the answer, as in SimpleSumWidget.
 * The slots only determine the layout, they do not influence the typing.
 *
 * @param a - The expected answer.
 * @param integerSlots - Requested integer slots, -1 to use the answer's digits.
 * @param decimalSlots - Requested decimal slots, -1 to use the answer's digits.
 * @returns The resolved slot counts, max(answer digits, requested slots).
 */
export function resolveSlots(
  a: NumberAnswer,
  integerSlots: number,
  decimalSlots: number,
): ResolvedSlots {
  const { integerDigits, decimalDigits } = digitsInScaledNumber(
    a.scaledValue,
    a.scaleExponent,
  );
  return {
    integer: Math.max(integerDigits, integerSlots),
    decimal: Math.max(decimalDigits, decimalSlots),
  };
}

/**
 * Does the answer box need room for a decimal separator? That is only the
 * case if both resolved counts are > 0, so the box does not change size
 * while typing.
 *
 * @param s - The resolved slots.
 * @returns True if a separator slot exists.
 */
export function hasSeparatorSlot(s: ResolvedSlots): boolean {
  return s.integer > 0 && s.decimal > 0;
}

/** How much of the expected answer the player has typed correctly so far */
export type NumberProgress = {
  /** Number of digits typed, over the whole number (the separator is not counted) */
  visibleDigits: number;
  /** Has the decimal separator been typed */
  separatorVisible: boolean;
};

/**
 * Has the player typed everything? Trailing zeros are never typed, so this
 * is the moment the game can finish the exercise.
 *
 * @param a - The expected answer.
 * @param p - The current progress.
 * @returns True if the answer is complete.
 */
export function isComplete(a: NumberAnswer, p: NumberProgress): boolean {
  const { integerDigits, decimalDigits } = digitsInScaledNumber(
    a.scaledValue,
    a.scaleExponent,
  );
  return (
    p.visibleDigits >= integerDigits + decimalDigits &&
    (decimalDigits === 0 || p.separatorVisible)
  );
}

/**
 * Determine the key that must be typed next.
 *
 * @param a - The expected answer.
 * @param p - The current progress.
 * @param separator - The decimal separator the player has to type.
 * @returns The next digit or the separator, or null if the answer is complete.
 */
export function nextExpectedKey(
  a: NumberAnswer,
  p: NumberProgress,
  separator: DecimalSeparator,
): string | null {
  if (isComplete(a, p)) return null;
  const required = determineRequiredDigitOrDecimalSeparator(
    a.scaledValue,
    a.scaleExponent,
    p.visibleDigits,
    p.separatorVisible,
  );
  return required === 'separator' ? separator : `${required}`;
}

/**
 * Process a typed key. Only the correct key is accepted.
 *
 * @param a - The expected answer.
 * @param p - The current progress.
 * @param key - The key that was typed, a digit or the separator.
 * @param separator - The decimal separator the player has to type.
 * @returns The new progress if the key was the expected one, otherwise null.
 */
export function advance(
  a: NumberAnswer,
  p: NumberProgress,
  key: string,
  separator: DecimalSeparator,
): NumberProgress | null {
  const expected = nextExpectedKey(a, p, separator);
  if (expected === null || key !== expected) return null;
  return key === separator
    ? { ...p, separatorVisible: true }
    : { ...p, visibleDigits: p.visibleDigits + 1 };
}
