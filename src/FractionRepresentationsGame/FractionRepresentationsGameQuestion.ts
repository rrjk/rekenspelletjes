import { Fraction } from '../Fraction';
import { randomFromSet } from '../Randomizer';
import type { FractionRepresentationsGameExtendedVariantInfo } from './FractionRepresentationsGameVariants';

/** One fraction exercise generated for the timed game. */
export interface FractionRepresentationsGameQuestion {
  /** Fraction that must be converted. */
  sourceFraction: Fraction;
  targetFraction: Fraction;
}

export const dummyQuestion: FractionRepresentationsGameQuestion = {
  sourceFraction: new Fraction(1, 2),
  targetFraction: new Fraction(1, 2),
};

/** Create a new fraction question, avoiding the previous value when possible.
 *
 * @param variantInfo Variant being played
 * @param previousQuestion Question created in the previous round
 */
export function createFractionRepresentationsGameQuestion(
  variantInfo: FractionRepresentationsGameExtendedVariantInfo,
  previousQuestion?: FractionRepresentationsGameQuestion,
): FractionRepresentationsGameQuestion {
  // Denominators must be chosen separately so that a denominator with many
  // possible numerators does not get a proportionally higher probability.
  const denominators = [...new Set(variantInfo.denominators)];
  const excludePreviousDenominator =
    previousQuestion !== undefined && denominators.length >= 3;

  let denominatorChoices = denominators.filter(denominator => denominator >= 2);
  if (excludePreviousDenominator && previousQuestion) {
    // With at least three choices, avoid the previous denominator entirely.
    denominatorChoices = denominatorChoices.filter(
      denominator =>
        denominator !== previousQuestion.sourceFraction.denominator,
    );
  }
  if (previousQuestion) {
    // Fraction.equal() compares fractions after simplification. For example,
    // 1/2 and 2/4 are equal. This means that a denominator can have no fraction
    // that is genuinely different from the previous exercise, even though it
    // has several numerators. Filter those denominators out here.
    denominatorChoices = denominatorChoices.filter(denominator =>
      Array.from(
        { length: denominator - 1 },
        (_, index) => new Fraction(index + 1, denominator),
      ).some(fraction => !fraction.equal(previousQuestion.sourceFraction)),
    );
  }

  if (denominatorChoices.length === 0) {
    throw new Error(
      `No fractions available for variant ${variantInfo.variant}`,
    );
  }

  const denominator = randomFromSet(denominatorChoices);
  // Choose the numerator only after the denominator, giving every numerator
  // for that denominator the same probability.
  // Again, use Fraction.equal() rather than comparing numerator and denominator
  // directly, because otherwise an equivalent fraction could repeat the
  // previous exercise after simplification.
  const numeratorChoices = Array.from(
    { length: denominator - 1 },
    (_, index) => index + 1,
  ).filter(
    numerator =>
      !previousQuestion ||
      !new Fraction(numerator, denominator).equal(
        previousQuestion.sourceFraction,
      ),
  );

  if (numeratorChoices.length === 0) {
    throw new Error(
      `No fractions available for variant ${variantInfo.variant}`,
    );
  }
  const sourceFraction = new Fraction(
    randomFromSet(numeratorChoices),
    denominator,
  );
  let targetFraction;
  if (variantInfo.source === 'pie') targetFraction = sourceFraction;
  else targetFraction = sourceFraction.simplify();

  return {
    sourceFraction,
    targetFraction,
  };
}
