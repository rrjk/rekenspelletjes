import { Fraction } from '../Fraction';
import { randomFromSet } from '../Randomizer';
import type { FractionRepresentationsGameExtendedVariantInfo } from './FractionRepresentationsGameVariants';

/** One fraction exercise generated for the timed game. */
export interface FractionRepresentationsGameQuestion {
  /** Fraction that must be converted. */
  fraction: Fraction;
}

/** Create a new fraction question, avoiding the previous value when possible.
 *
 * @param variantInfo Variant being played
 * @param previousQuestion Question created in the previous round
 */
export function createFractionRepresentationsGameQuestion(
  variantInfo: FractionRepresentationsGameExtendedVariantInfo,
  previousQuestion?: FractionRepresentationsGameQuestion,
): FractionRepresentationsGameQuestion {
  const fractions = variantInfo.denominators.flatMap(denominator =>
    Array.from(
      { length: denominator - 1 },
      (_, index) => new Fraction(index + 1, denominator),
    ),
  );
  const choices = previousQuestion
    ? fractions.filter(fraction => !fraction.equal(previousQuestion.fraction))
    : fractions;
  if (choices.length === 0) {
    throw new Error(
      `No fractions available for variant ${variantInfo.variant}`,
    );
  }
  return { fraction: randomFromSet(choices) };
}
