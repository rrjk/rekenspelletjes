import { create__Name__Question } from './__Name__Question';
import { get__Name__Variant, __camel__Variants } from './__Name__Variants';

// TODO(game): adapt these checks to the questions of this game
test.each(Object.keys(__camel__Variants))(
  'questions for variant %s are correct and within range',
  code => {
    const variant = get__Name__Variant(code);
    for (let i = 0; i < 200; i += 1) {
      const question = create__Name__Question(variant);
      expect(question.operand1 + question.operand2).toBe(question.answer);
      expect(question.operand1).toBeGreaterThanOrEqual(1);
      expect(question.operand2).toBeGreaterThanOrEqual(1);
      expect(question.answer).toBeLessThanOrEqual(variant.maxAnswer);
    }
  },
);
