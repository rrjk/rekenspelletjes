// eslint-disable-next-line max-classes-per-file
import { gcd } from './NumberHelperFunctions';

export type FractionRepresentation =
  | 'fraction'
  | 'piechart'
  | 'percentage'
  | 'decimal';

export class Fraction {
  numerator: number;
  denominator: number;

  constructor(numerator?: number, denumerator?: number) {
    this.numerator = numerator === undefined ? 1 : numerator;
    this.denominator = denumerator === undefined ? 1 : denumerator;
  }

  get value() {
    const _gcd = gcd(this.numerator, this.denominator);
    return `${this.numerator / _gcd}/${this.denominator / _gcd}`;
  }

  equal(fraction: Fraction) {
    return this.value === fraction.value;
  }

  /**
   * Reduce the fraction to its lowest terms.
   *
   * @returns The simplified fraction.
   */
  simplify(): Fraction {
    const divisor = gcd(this.numerator, this.denominator);
    return new Fraction(this.numerator / divisor, this.denominator / divisor);
  }
}

/**
 * Convert the `fraction` attribute (JSON) to a Fraction.
 *
 * @param value - The attribute value, or null if the attribute is absent.
 * @returns The parsed fraction, or 3/4 if the attribute is absent or invalid.
 */
export function convertFractionAttribute(value: string | null): Fraction {
  const fallback = new Fraction(3, 4);
  if (value === null) return fallback;

  try {
    const parsed: unknown = JSON.parse(value);
    // If parsed is null, this destructuring throws and we land in the catch.
    const { numerator, denominator } = parsed as Record<string, unknown>;

    if (
      typeof numerator === 'number' &&
      typeof denominator === 'number' &&
      Number.isInteger(numerator) &&
      Number.isInteger(denominator) &&
      denominator !== 0
    ) {
      return new Fraction(numerator, denominator);
    }
  } catch {
    // Malformed JSON or null: use the fallback.
  }

  return fallback;
}

export class FractionAndRepresentation {
  fraction: Fraction;
  representation: FractionRepresentation;

  constructor(
    numerator?: number,
    denumerator?: number,
    representation?: FractionRepresentation,
  ) {
    this.fraction = new Fraction(numerator, denumerator);
    this.representation =
      representation === undefined ? 'fraction' : representation;
  }

  equal(f: FractionAndRepresentation) {
    if (
      (this.representation === 'piechart' || f.representation === 'piechart') &&
      this.representation !== f.representation
    )
      return (
        this.fraction.denominator === f.fraction.denominator &&
        this.fraction.numerator === f.fraction.numerator
      );
    return this.fraction.value === f.fraction.value;
  }
}
