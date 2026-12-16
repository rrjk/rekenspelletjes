import type { FractionRepresentationsGameQuestion } from './FractionRepresentationsGameQuestion';
import { createFractionRepresentationsGameQuestion } from './FractionRepresentationsGameQuestion';
import {
  getFractionRepresentationsGameVariant,
  fractionRepresentationsGameVariants,
} from './FractionRepresentationsGameVariants';

test.each(Object.keys(fractionRepresentationsGameVariants))(
  'questions for variant %s use allowed proper fractions and avoid repeats',
  code => {
    const variant = getFractionRepresentationsGameVariant(code);
    let previousQuestion: FractionRepresentationsGameQuestion | undefined =
      undefined;
    for (let i = 0; i < 200; i += 1) {
      const question = createFractionRepresentationsGameQuestion(
        variant,
        previousQuestion,
      );
      expect(variant.denominators).toContain(
        question.sourceFraction.denominator,
      );
      expect(question.sourceFraction.numerator).toBeGreaterThan(0);
      expect(question.sourceFraction.numerator).toBeLessThan(
        question.sourceFraction.denominator,
      );
      if (previousQuestion)
        expect(
          question.sourceFraction.equal(previousQuestion.sourceFraction),
        ).toBe(false);
      previousQuestion = question;
    }
  },
);
