import type { Operator } from '../Operator';
import { randomIntFromRange } from '../Randomizer';
import type { __Name__ExtendedVariantInfo } from './__Name__Variants';

/** A generated question in the timed game. */
export interface __Name__Question {
  /** First operand. */
  operand1: number;
  /** Second operand. */
  operand2: number;
  /** Operator used to calculate the answer. */
  operator: Operator;
  /** Non-negative integer, as it is typed on the digit keyboard */
  answer: number;
}

/** Create a new question.
 * TODO(game): replace this dummy addition by the questions of this game.
 *
 * @param variantInfo Variant being played
 * @param previousQuestion Complete question from the previous round
 * @returns A new question that differs from the previous question when possible
 */
export function create__Name__Question(
  variantInfo: __Name__ExtendedVariantInfo,
  previousQuestion?: __Name__Question,
): __Name__Question {
  let answer = randomIntFromRange(2, variantInfo.maxAnswer);
  for (
    let i = 0;
    i < 10 && answer === previousQuestion?.answer;
    i += 1
  )
    answer = randomIntFromRange(2, variantInfo.maxAnswer);

  const operand1 = randomIntFromRange(1, answer - 1);
  return { operand1, operand2: answer - operand1, operator: 'plus', answer };
}
