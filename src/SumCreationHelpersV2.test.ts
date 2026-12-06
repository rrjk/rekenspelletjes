import { expect, test } from '@jest/globals';
import {
  randomMinusSumWithoutSplit,
  type Sum,
  type SumRangeParameters,
  minusSumWithoutSplit,
  minusSumWithSplit,
  plusSumWithoutSplit,
  plusSumWithSplit,
  randomMinusSumWithSplit,
  randomPlusSumWithoutSplit,
  randomPlusSumWithSplit,
} from './SumCreationHelpersV2';

import { inRange } from './NumberHelperFunctions';

/** Number of iterations to believe random answers comply */
const numberIterations = 1000; // 100 is enough for regression, use 1000 to test in case of progression

function testPostconditionsCreateMinusSumWithoutSplit(
  params: SumRangeParameters,
  result: Sum,
): void {
  // Check that the answer is correct
  expect(result.leftOperand - result.rightOperand).toBe(result.answer);
  expect(inRange(params.leftRange, result.leftOperand)).toBe(true);
  expect(inRange(params.rightRange, result.rightOperand)).toBe(true);
  expect(inRange(params.answerRange, result.answer)).toBe(true);
  expect(
    minusSumWithoutSplit.isValid(result.leftOperand, result.rightOperand),
  ).toBe(true);
}

function testPostconditionsCreateMinusSumWithSplit(
  params: SumRangeParameters,
  result: Sum,
): void {
  // Check that the answer is correct
  expect(result.leftOperand - result.rightOperand).toBe(result.answer);
  expect(inRange(params.leftRange, result.leftOperand)).toBe(true);
  expect(inRange(params.rightRange, result.rightOperand)).toBe(true);
  expect(inRange(params.answerRange, result.answer)).toBe(true);
  expect(
    minusSumWithSplit.isValid(result.leftOperand, result.rightOperand),
  ).toBe(true);
}

function testPostconditionsCreatePlusSumWithSplit(
  params: SumRangeParameters,
  result: Sum,
): void {
  // Check that the answer is correct
  expect(result.leftOperand + result.rightOperand).toBe(result.answer);
  expect(inRange(params.leftRange, result.leftOperand)).toBe(true);
  expect(inRange(params.rightRange, result.rightOperand)).toBe(true);
  expect(inRange(params.answerRange, result.answer)).toBe(true);
  expect(
    plusSumWithSplit.isValid(result.leftOperand, result.rightOperand),
  ).toBe(true);
}

function testPostconditionsCreatePlusSumWithoutSplit(
  params: SumRangeParameters,
  result: Sum,
): void {
  // Check that the answer is correct
  expect(result.leftOperand + result.rightOperand).toBe(result.answer);
  expect(inRange(params.leftRange, result.leftOperand)).toBe(true);
  expect(inRange(params.rightRange, result.rightOperand)).toBe(true);
  expect(inRange(params.answerRange, result.answer)).toBe(true);
  expect(
    plusSumWithoutSplit.isValid(result.leftOperand, result.rightOperand),
  ).toBe(true);
}

describe('Test validity functions', () => {
  test(`PlusWithoutSplit, 5+3`, () => {
    expect(plusSumWithoutSplit.isValid(5, 3)).toBe(true);
  });
  test(`PlusWithoutSplit, 34+0`, () => {
    expect(plusSumWithoutSplit.isValid(34, 0)).toBe(true);
  });
  test(`PlusWithoutSplit, 58+2`, () => {
    expect(plusSumWithoutSplit.isValid(58, 2)).toBe(true);
  });
  test(`PlusWithoutSplit, 30+9`, () => {
    expect(plusSumWithoutSplit.isValid(30, 9)).toBe(true);
  });
  test(`PlusWithoutSplit, 30+10`, () => {
    expect(plusSumWithoutSplit.isValid(30, 10)).toBe(true);
  });
  test(`PlusWithoutSplit, 109+2`, () => {
    expect(plusSumWithoutSplit.isValid(109, 2)).toBe(false);
  });
  test(`PlusWithoutSplit, 12+9`, () => {
    expect(plusSumWithoutSplit.isValid(12, 9)).toBe(false);
  });

  test(`PlusWithSplit, 5+3`, () => {
    expect(plusSumWithSplit.isValid(5, 3)).toBe(false);
  });
  test(`PlusWithSplit, 34+0`, () => {
    expect(plusSumWithSplit.isValid(34, 0)).toBe(false);
  });
  test(`PlusWithSplit, 58+2`, () => {
    expect(plusSumWithSplit.isValid(58, 2)).toBe(false);
  });
  test(`PlusWithSplit, 30+9`, () => {
    expect(plusSumWithSplit.isValid(30, 9)).toBe(false);
  });
  test(`PlusWithSplit, 30+10`, () => {
    expect(plusSumWithSplit.isValid(30, 10)).toBe(false);
  });
  test(`PlusWithSplit, 109+2`, () => {
    expect(plusSumWithSplit.isValid(109, 2)).toBe(true);
  });
  test(`PlusWithSplit, 12+9`, () => {
    expect(plusSumWithSplit.isValid(12, 9)).toBe(true);
  });
  test(`PlusWithSplit, 1+9`, () => {
    expect(plusSumWithSplit.isValid(1, 9)).toBe(false);
  });

  test(`MinusWithoutSplit, 5-3`, () => {
    expect(minusSumWithoutSplit.isValid(5, 3)).toBe(true);
  });
  test(`MinusWithoutSplit, 34-0`, () => {
    expect(minusSumWithoutSplit.isValid(34, 0)).toBe(true);
  });
  test(`MinusWithoutSplit, 34-10`, () => {
    expect(minusSumWithoutSplit.isValid(34, 10)).toBe(true);
  });
  test(`MinusWithoutSplit, 58-8`, () => {
    expect(minusSumWithoutSplit.isValid(58, 8)).toBe(true);
  });
  test(`MinusWithoutSplit, 30-9`, () => {
    expect(minusSumWithoutSplit.isValid(30, 9)).toBe(true);
  });
  test(`MinusWithoutSplit, 103-4`, () => {
    expect(minusSumWithoutSplit.isValid(103, 4)).toBe(false);
  });
  test(`MinusWithoutSplit, 12-9`, () => {
    expect(minusSumWithoutSplit.isValid(12, 9)).toBe(false);
  });
  test(`MinusWithSplit, 5-3`, () => {
    expect(minusSumWithSplit.isValid(5, 3)).toBe(false);
  });
  test(`MinusWithSplit, 34-0`, () => {
    expect(minusSumWithSplit.isValid(34, 0)).toBe(false);
  });
  test(`MinusWithSplit, 34-10`, () => {
    expect(minusSumWithSplit.isValid(34, 10)).toBe(false);
  });
  test(`MinusWithSplit, 58-8`, () => {
    expect(minusSumWithSplit.isValid(58, 8)).toBe(false);
  });
  test(`MinusWithSplit, 30-9`, () => {
    expect(minusSumWithSplit.isValid(30, 9)).toBe(false);
  });
  test(`MinusWithSplit, 103-4`, () => {
    expect(minusSumWithSplit.isValid(103, 4)).toBe(true);
  });
  test(`MinusWithSplit, 12-9`, () => {
    expect(minusSumWithSplit.isValid(12, 9)).toBe(true);
  });
});

describe('randomMinusSumWithoutSplit', () => {
  test('Range left 0-10, answer 0-10, right 0-9, no split - sums like 7-5', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11).fill(true, 0, 11);
    const expectedRightOperands = Array(11).fill(true, 0, 10);
    const expectedAnswers = Array(11).fill(true, 0, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 0, max: 10 },
        rightRange: { min: 0, max: 9 },
        answerRange: { min: 0, max: 10 },
      };
      const result: Sum = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test('Range left 10-20, answer 10-20, right 0-9, no split - sums like 17-5', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11).fill(true, 0, 11);
    const expectedRightOperands = Array(11).fill(true, 0, 10);
    const expectedAnswers = Array(11).fill(true, 0, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 10, max: 20 },
        rightRange: { min: 0, max: 9 },
        answerRange: { min: 10, max: 20 },
      };
      const result: Sum = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand - 10] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer - 10] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test('Range left 11-20, answer 10, right 1-10, no split - sums like 16 - .. = 10', () => {
    const leftOperands = Array(10).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(1).fill(false);

    const expectedLeftOperands = Array(10).fill(true, 0, 10);
    const expectedRightOperands = Array(10).fill(true, 0, 10);
    const expectedAnswers = Array(1).fill(true);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 11, max: 20 },
        rightRange: { min: 1, max: 10 },
        answerRange: { min: 10, max: 10 },
      };
      const result: Sum = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand - 11] = true;
      rightOperands[result.rightOperand - 1] = true;
      answers[result.answer - 10] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test(`Range left 10, answer 0-10, right 0-9, no split - sums like 10-2`, () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11)
      .fill(false, 0, 10)
      .fill(true, 10, 11);
    const expectedRightOperands = Array(10).fill(true, 0, 10);
    const expectedAnswers = Array(11).fill(false, 0, 1).fill(true, 1, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 10, max: 10 },
        rightRange: { min: 0, max: 9 },
        answerRange: { min: 0, max: 10 },
      };
      const result: Sum = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test('Range left 15-25, answer 11-21, right 0-9, no split', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11).fill(true, 0, 11);
    const expectedRightOperands = Array(10).fill(true, 0, 10);
    const expectedAnswers = Array(11).fill(true, 0, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 15, max: 25 },
        rightRange: { min: 0, max: 9 },
        answerRange: { min: 11, max: 21 },
      };
      const result: Sum = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand - 15] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer - 11] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
});

describe('randomMinusSumWithSplit', () => {
  test('Range left 10-20, answer 0-10, right 0-9, with split - sums like 16-8', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(10).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11)
      .fill(false, 0, 1)
      .fill(true, 1, 9)
      .fill(false, 9, 11);
    const expectedRightOperands = Array(10).fill(false, 0, 2).fill(true, 2, 10);
    const expectedAnswers = Array(11)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 10, max: 20 },
        rightRange: { min: 0, max: 9 },
        answerRange: { min: 0, max: 10 },
      };
      const result: Sum = randomMinusSumWithSplit(params);
      testPostconditionsCreateMinusSumWithSplit(params, result);
      leftOperands[result.leftOperand - 10] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
});

describe('randomMinusSumWithSplit', () => {
  test('Range left 50-70, answer 20-40, right 20-40, with split - sums like 56-28', () => {
    const leftOperands = Array(21).fill(false);
    const rightOperands = Array(21).fill(false);
    const answers = Array(21).fill(false);

    const expectedLeftOperands = Array(21)
      .fill(false, 0, 1)
      .fill(true, 1, 9)
      .fill(false, 9, 11)
      .fill(true, 11, 19)
      .fill(false, 19, 21);
    const expectedRightOperands = Array(21)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 12)
      .fill(true, 12, 20)
      .fill(false, 20, 21);
    const expectedAnswers = Array(21)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 12)
      .fill(true, 12, 20)
      .fill(false, 20, 21);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 50, max: 70 },
        rightRange: { min: 20, max: 40 },
        answerRange: { min: 20, max: 50 },
      };
      const result: Sum = randomMinusSumWithSplit(params);
      testPostconditionsCreateMinusSumWithSplit(params, result);
      leftOperands[result.leftOperand - 50] = true;
      rightOperands[result.rightOperand - 20] = true;
      answers[result.answer - 20] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
});

describe('randomPlusSumWithoutSplit', () => {
  test('Range left 0-10, answer 0-10, right 0-10, no split - sums like 3+4', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(11).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11).fill(true, 0, 11);
    const expectedRightOperands = Array(11).fill(true, 0, 11);
    const expectedAnswers = Array(11).fill(true, 0, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 0, max: 10 },
        rightRange: { min: 0, max: 10 },
        answerRange: { min: 0, max: 10 },
      };
      const result: Sum = randomPlusSumWithoutSplit(params);
      testPostconditionsCreatePlusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test('Range left 10-20, answer 0-10, right 10-20, no split - sums like 15+2', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(11).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11).fill(true, 0, 11);
    const expectedRightOperands = Array(11).fill(true, 0, 11);
    const expectedAnswers = Array(11).fill(true, 0, 11);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 10, max: 20 },
        rightRange: { min: 0, max: 10 },
        answerRange: { min: 10, max: 20 },
      };
      const result: Sum = randomPlusSumWithoutSplit(params);
      testPostconditionsCreatePlusSumWithoutSplit(params, result);
      leftOperands[result.leftOperand - 10] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer - 10] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
});

describe('randomPlusSumWithSplit', () => {
  test('Range left 0-10, answer 10-20, right 0-10 - sums like 6+8', () => {
    const leftOperands = Array(11).fill(false);
    const rightOperands = Array(11).fill(false);
    const answers = Array(11).fill(false);

    const expectedLeftOperands = Array(11)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 11);
    const expectedRightOperands = Array(11)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 11);
    const expectedAnswers = Array(11)
      .fill(false, 0, 1)
      .fill(true, 1, 9)
      .fill(false, 9, 11);
    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 0, max: 10 },
        rightRange: { min: 0, max: 10 },
        answerRange: { min: 10, max: 20 },
      };
      const result: Sum = randomPlusSumWithSplit(params);
      testPostconditionsCreatePlusSumWithSplit(params, result);
      leftOperands[result.leftOperand] = true;
      rightOperands[result.rightOperand] = true;
      answers[result.answer - 10] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
  test('Range left 50-70, answer 70-90, right 10-20, no split - sums like 56+8', () => {
    const leftOperands = Array(21).fill(false);
    const rightOperands = Array(11).fill(false);
    const answers = Array(21).fill(false);

    const expectedLeftOperands = Array(21)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 12)
      .fill(true, 12, 20)
      .fill(false, 20, 21);
    const expectedRightOperands = Array(11)
      .fill(false, 0, 2)
      .fill(true, 2, 10)
      .fill(false, 10, 11);
    const expectedAnswers = Array(21)
      .fill(false, 0, 1)
      .fill(true, 1, 9)
      .fill(false, 9, 11)
      .fill(true, 11, 19)
      .fill(false, 19, 21);

    for (let i = 0; i < numberIterations; i++) {
      const params: SumRangeParameters = {
        leftRange: { min: 50, max: 70 },
        rightRange: { min: 10, max: 20 },
        answerRange: { min: 70, max: 90 },
      };
      const result: Sum = randomPlusSumWithSplit(params);
      testPostconditionsCreatePlusSumWithSplit(params, result);
      leftOperands[result.leftOperand - 50] = true;
      rightOperands[result.rightOperand - 10] = true;
      answers[result.answer - 70] = true;
    }
    expect(leftOperands).toEqual(expectedLeftOperands);
    expect(rightOperands).toEqual(expectedRightOperands);
    expect(answers).toEqual(expectedAnswers);
  });
});

/* -------------------------------------------------------------------------
 * Allowed left units
 * ---------------------------------------------------------------------- */

/** Runs the generator many times and returns the distinct left operands, sorted. */
function collectLeftOperands(
  generate: () => Sum,
  check: (result: Sum) => void,
): number[] {
  const seen = new Set<number>();
  for (let i = 0; i < numberIterations; i++) {
    const result = generate();
    check(result);
    seen.add(result.leftOperand);
  }
  return [...seen].sort((a, b) => a - b);
}

describe('allowedLeftUnits: whole decades', () => {
  test('plus without split, left 0-50 -> only 0, 10, ..., 50', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 0, max: 50 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([0, 10, 20, 30, 40, 50]);
  });

  test('minus without split, left 0-50 -> only 0, 10, ..., 50', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 0, max: 50 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 50 },
      allowedLeftUnits: [0],
    };
    const lefts = collectLeftOperands(
      () => randomMinusSumWithoutSplit(params),
      r => testPostconditionsCreateMinusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([0, 10, 20, 30, 40, 50]);
  });

  test('range starting at 30 includes 30 and the upper bound 70', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 30, max: 70 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([30, 40, 50, 60, 70]);
  });

  test('range starting at 16 starts at the first decade, 20', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 16, max: 47 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([20, 30, 40]);
  });

  test('range with exactly one decade always returns that decade', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 20, max: 29 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0],
    };
    const lefts = collectLeftOperands(
      () => randomMinusSumWithoutSplit(params),
      r => testPostconditionsCreateMinusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([20]);
  });

  test('every valid (left, right) pair is equally likely', () => {
    /*
     * Left 10 has 1 valid sum (10 - 0 = 10), left 20 has 9 valid sums
     * (20 - 1 ... 20 - 9), so left 20 must be chosen ~90% of the time.
     */
    const params: SumRangeParameters = {
      leftRange: { min: 10, max: 20 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 10, max: 19 },
      allowedLeftUnits: [0],
    };
    let count20 = 0;
    for (let i = 0; i < numberIterations; i++) {
      const result = randomMinusSumWithoutSplit(params);
      testPostconditionsCreateMinusSumWithoutSplit(params, result);
      if (result.leftOperand === 20) {
        count20 += 1;
      }
    }
    expect(count20 / numberIterations).toBeGreaterThan(0.85);
    expect(count20 / numberIterations).toBeLessThan(0.95);
  });
});

describe('allowedLeftUnits: other digits', () => {
  test('units 2 and 4, left 10-30 -> 12, 14, 22, 24', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 10, max: 30 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [2, 4],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([12, 14, 22, 24]);
  });

  test('order and duplicates in allowedLeftUnits do not matter', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 10, max: 30 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [4, 2, 2, 4],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([12, 14, 22, 24]);
  });

  test('units 0 and 5, left 16-50 -> 20, 25, ..., 50', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 16, max: 50 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0, 5],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([20, 25, 30, 35, 40, 45, 50]);
  });

  test('units 1 and 6, left 16-41 -> 16, 21, ..., 41', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 16, max: 41 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [1, 6],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([16, 21, 26, 31, 36, 41]);
  });

  test('allowed digits that do not occur in the range are harmless', () => {
    // Range 12-14 contains units 2, 3 and 4 only; 7 never occurs.
    const params: SumRangeParameters = {
      leftRange: { min: 12, max: 14 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [2, 7],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithoutSplit(params),
      r => testPostconditionsCreatePlusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([12]);
  });

  test('allowing all digits behaves like no restriction', () => {
    const params: SumRangeParameters = {
      leftRange: { min: 20, max: 25 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    };
    const lefts = collectLeftOperands(
      () => randomMinusSumWithoutSplit(params),
      r => testPostconditionsCreateMinusSumWithoutSplit(params, r),
    );
    expect(lefts).toEqual([20, 21, 22, 23, 24, 25]);
  });

  test('plus with split, units 1 and 6: lefts without any valid right are never chosen', () => {
    /*
     * Allowed lefts: 16, 21, 26, 31, 36, 41.
     * A split needs left units >= 2, so 21, 31 and 41 have no valid rights.
     */
    const params: SumRangeParameters = {
      leftRange: { min: 16, max: 41 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [1, 6],
    };
    const lefts = collectLeftOperands(
      () => randomPlusSumWithSplit(params),
      r => testPostconditionsCreatePlusSumWithSplit(params, r),
    );
    expect(lefts).toEqual([16, 26, 36]);
  });

  test('minus with split, units 0 and 5: whole tenfolds are never chosen', () => {
    /*
     * Allowed lefts: 20, 25, ..., 50. Only 25, 35 and 45 can require a split.
     */
    const params: SumRangeParameters = {
      leftRange: { min: 20, max: 50 },
      rightRange: { min: 0, max: 9 },
      answerRange: { min: 0, max: 100 },
      allowedLeftUnits: [0, 5],
    };
    const lefts = collectLeftOperands(
      () => randomMinusSumWithSplit(params),
      r => testPostconditionsCreateMinusSumWithSplit(params, r),
    );
    expect(lefts).toEqual([25, 35, 45]);
  });
});

describe('allowedLeftUnits: errors', () => {
  /** The error must be a RangeError, with a message that matches. */
  function expectRangeError(fn: () => unknown, message: RegExp): void {
    expect(fn).toThrow(RangeError);
    expect(fn).toThrow(message);
  }

  const baseParams = {
    leftRange: { min: 0, max: 100 },
    rightRange: { min: 0, max: 20 },
    answerRange: { min: 0, max: 100 },
  };

  test('requiring a split is impossible with whole tenfolds only', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      allowedLeftUnits: [0],
    };
    expectRangeError(
      () => randomPlusSumWithSplit(params),
      /'plus with split' sum cannot be created.*units digit\(s\) 0,/,
    );
    expectRangeError(
      () => randomMinusSumWithSplit(params),
      /'minus with split' sum cannot be created.*units digit\(s\) 0,/,
    );
  });

  test('plus with split: lefts ending in 1 can never split', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      allowedLeftUnits: [1],
    };
    expectRangeError(
      () => randomPlusSumWithSplit(params),
      /'plus with split' sum cannot be created.*units digit\(s\) 1,/,
    );
  });

  test('minus with split: lefts ending in 9 can never split', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      allowedLeftUnits: [9],
    };
    expectRangeError(
      () => randomMinusSumWithSplit(params),
      /'minus with split' sum cannot be created.*units digit\(s\) 9,/,
    );
  });

  test('requiring a split is possible when at least one digit can split', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      allowedLeftUnits: [0, 5],
    };
    expect(() => randomPlusSumWithSplit(params)).not.toThrow();
    expect(() => randomMinusSumWithSplit(params)).not.toThrow();
  });

  test('without a split requirement, whole tenfolds are fine', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      allowedLeftUnits: [0],
    };
    expect(() => randomPlusSumWithoutSplit(params)).not.toThrow();
    expect(() => randomMinusSumWithoutSplit(params)).not.toThrow();
  });

  test('only digits that occur in the left range are considered', () => {
    // Allowed 0 and 5: the range 20-24 only contains 20, the range 20-25 also 25.
    const withFive: SumRangeParameters = {
      ...baseParams,
      leftRange: { min: 20, max: 25 },
      allowedLeftUnits: [0, 5],
    };
    const onlyTwenty: SumRangeParameters = {
      ...withFive,
      leftRange: { min: 20, max: 24 },
    };
    expect(() => randomMinusSumWithSplit(withFive)).not.toThrow();
    expectRangeError(
      () => randomMinusSumWithSplit(onlyTwenty),
      /'minus with split' sum cannot be created.*units digit\(s\) 0,/,
    );
  });

  test('no number in the left range ends in an allowed digit', () => {
    const params: SumRangeParameters = {
      ...baseParams,
      leftRange: { min: 11, max: 19 },
      allowedLeftUnits: [0],
    };
    expectRangeError(
      () => randomPlusSumWithoutSplit(params),
      /left range 11-19 contains no number ending in an allowed units digit \(0\)/,
    );
  });

  test('impossible because of the ranges still gives the generic error, with the digits', () => {
    // Units digit 5 can split in a plus sum, but 5 + (right >= 6) exceeds the answer range.
    const params: SumRangeParameters = {
      ...baseParams,
      answerRange: { min: 0, max: 10 },
      allowedLeftUnits: [5],
    };
    expectRangeError(
      () => randomPlusSumWithSplit(params),
      /No valid sum exists.*units digit\(s\) 5/,
    );
  });

  test('an empty list is rejected', () => {
    const params: SumRangeParameters = { ...baseParams, allowedLeftUnits: [] };
    expectRangeError(
      () => randomPlusSumWithoutSplit(params),
      /must contain at least one units digit/,
    );
  });

  test.each([10, -1, 1.5, Number.NaN])(
    'invalid digit %p is rejected',
    digit => {
      const params: SumRangeParameters = {
        ...baseParams,
        // Bypass the UnitsDigit type, as data from outside could.
        allowedLeftUnits: [2, digit as never],
      };
      expectRangeError(
        () => randomMinusSumWithoutSplit(params),
        /may only contain the digits 0-9/,
      );
    },
  );
});

describe('canHaveValidRight is consistent with isValid', () => {
  const rules = [
    minusSumWithoutSplit,
    minusSumWithSplit,
    plusSumWithoutSplit,
    plusSumWithSplit,
  ];

  test.each(rules.map(rule => [rule.name, rule] as const))(
    '%s',
    (_name, rule) => {
      for (let leftUnits = 0; leftUnits <= 9; leftUnits++) {
        // isValid only depends on the units digits, so units 0-9 cover everything.
        let expected = false;
        for (let rightUnits = 0; rightUnits <= 9; rightUnits++) {
          if (rule.isValid(leftUnits, rightUnits)) {
            expected = true;
          }
        }
        expect(rule.canHaveValidRight(leftUnits)).toBe(expected);
      }
    },
  );
});
