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
 * @returns The parsed fraction, or 3/4 if there is no attribute.
 */
export function convertFractionAttribute(value: string | null): Fraction {
  if (value !== null) return JSON.parse(value) as Fraction;
  return new Fraction(3, 4);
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
