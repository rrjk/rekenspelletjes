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
      expect(variant.denominators).toContain(question.fraction.denominator);
      expect(question.fraction.numerator).toBeGreaterThan(0);
      expect(question.fraction.numerator).toBeLessThan(
        question.fraction.denominator,
      );
      if (previousQuestion)
        expect(question.fraction.equal(previousQuestion.fraction)).toBe(false);
      previousQuestion = question;
    }
  },
);
