import { NumberRange } from './NumberHelperFunctions';
import { AdditionOperator, Operator } from './Operator';
import { UnexpectedValueError } from './UnexpectedValueError';

export type Sum = {
  leftOperand: number;
  rightOperand: number;
  answer: number;
  operator: Operator;
};

/** A units (singles) digit */
export type UnitsDigit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Parameters for addition and substraction sums
 */
export type SumRangeParameters = {
  leftRange: NumberRange;
  rightRange: NumberRange;
  answerRange: NumberRange;
  /**
   * Optional. When supplied, the left operand must end in one of these
   * units digits. Within leftRange, all other numbers are excluded.
   *
   * Examples:
   *
   *   [0]    -> whole tenfolds: 0, 10, 20, ...
   *   [2, 4] -> 2, 4, 12, 14, 22, 24, ...
   *   [0, 5] -> 0, 5, 10, 15, ...
   *
   * Order and duplicates do not matter. Assumes non-negative left operands.
   */
  allowedLeftUnits?: readonly UnitsDigit[];
};

export type AdditionSubstractionSumParameters = SumRangeParameters & {
  requireSplit: boolean;
  operator: AdditionOperator;
};

type SumRule = {
  /**
   * Human readable name of the rule, used in error messages.
   */
  name: string;

  /**
   * Whether a left operand with the given units digit can ever have
   * a valid right operand, ignoring all ranges.
   *
   * This must be consistent with isValid: it is true exactly when
   * isValid(left, right) holds for at least one right operand.
   * All rules currently depend on the units digits only.
   */
  canHaveValidRight(leftUnits: number): boolean;

  /**
   * The simple definition of the educational rule.
   *
   * This is useful for testing and documentation.
   */
  isValid(left: number, right: number): boolean;

  /**
   * Counts the number of valid right operands in the
   * supplied range.
   *
   * This must NOT enumerate the values.
   */
  countValidRights(left: number, rightRange: NumberRange): number;

  /**
   * Returns the nth valid right operand.
   *
   * index is zero-based.
   *
   * This must NOT enumerate all valid values.
   */
  findNthValidRight(
    left: number,
    rightRange: NumberRange,
    index: number,
  ): number;
};

type ArithmeticOperation = {
  calculateAnswer(left: number, right: number): number;

  /**
   * Given a left operand and the allowed answer/right ranges,
   * determine the possible range of right operands.
   */
  getRightRange(
    left: number,
    rightRange: NumberRange,
    answerRange: NumberRange,
  ): NumberRange | null;

  getOperator(): Operator;
};

/* -------------------------------------------------------------------------
 * Generic random sum generator
 * ---------------------------------------------------------------------- */

/**
 * Generates a random arithmetic sum.
 *
 * Every valid (left, right) pair has equal probability.
 *
 * The function only iterates over the possible left operands.
 * It does not enumerate all possible pairs.
 */
function randomArithmeticSum(
  sumParameters: SumRangeParameters,
  /*  leftRange: NumberRange,
  rightRange: NumberRange,
  answerRange: NumberRange,*/
  operation: ArithmeticOperation,
  rule: SumRule,
): Sum {
  assertAllowedLeftUnitsUsable(
    sumParameters.leftRange,
    sumParameters.allowedLeftUnits,
    rule,
  );

  /*
   * cumulativeCounts[i] contains the total number of valid
   * sums for all left operands up to and including leftRange.min + i.
   *
   * Left operands that are not allowed simply have a count of 0.
   */
  const cumulativeCounts: number[] = [];

  let totalValid = 0;

  for (
    let left = sumParameters.leftRange.min;
    left <= sumParameters.leftRange.max;
    left++
  ) {
    const leftIsAllowed = isAllowedLeftOperand(
      left,
      sumParameters.allowedLeftUnits,
    );

    let possibleRights: NumberRange | null = null;

    if (leftIsAllowed) {
      possibleRights = operation.getRightRange(
        left,
        sumParameters.rightRange,
        sumParameters.answerRange,
      );
    }

    const count =
      possibleRights === null ? 0 : rule.countValidRights(left, possibleRights);

    totalValid += count;
    cumulativeCounts.push(totalValid);
  }

  if (totalValid === 0) {
    let message = 'No valid sum exists for the given ranges and rule';

    if (sumParameters.allowedLeftUnits !== undefined) {
      const digits = describeUnits(sumParameters.allowedLeftUnits);
      message += ` and allowed left units digit(s) ${digits}`;
    }

    throw new RangeError(`${message}.`);
  }

  /*
   * Treat every valid sum as one equally likely item.
   */
  const selection = Math.floor(Math.random() * totalValid);

  /*
   * Find which left operand contains the selected sum.
   * We use binary search here
   */
  let low = 0;
  let high = cumulativeCounts.length - 1;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);

    if (selection < cumulativeCounts[middle]) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }

  const left = sumParameters.leftRange.min + low;

  /*
   * Convert the global selection into an index within
   * the valid right operands for this particular left.
   */
  const previousCount = low === 0 ? 0 : cumulativeCounts[low - 1];

  const rightIndex = selection - previousCount;

  const possibleRights = operation.getRightRange(
    left,
    sumParameters.rightRange,
    sumParameters.answerRange,
  );

  if (possibleRights === null) {
    throw new Error(
      'Internal error: selected left operand has no right range.',
    );
  }

  const right = rule.findNthValidRight(left, possibleRights, rightIndex);

  const answer = operation.calculateAnswer(left, right);

  return {
    leftOperand: left,
    rightOperand: right,
    answer,
    operator: operation.getOperator(),
  };
}

/* -------------------------------------------------------------------------
 * Arithmetic operations
 * ---------------------------------------------------------------------- */

const subtraction: ArithmeticOperation = {
  calculateAnswer(left, right) {
    return left - right;
  },
  getOperator() {
    return 'minus';
  },

  getRightRange(left, rightRange, answerRange) {
    /*
     * answer = left - right
     *
     * answerRange.min <= left - right <= answerRange.max
     *
     * therefore:
     *
     * left - answerRange.max <= right
     * right <= left - answerRange.min
     */
    const min = Math.max(rightRange.min, left - answerRange.max);

    const max = Math.min(rightRange.max, left - answerRange.min);

    return min <= max ? { min, max } : null;
  },
};

const addition: ArithmeticOperation = {
  calculateAnswer(left, right) {
    return left + right;
  },
  getOperator() {
    return 'plus';
  },

  getRightRange(left, rightRange, answerRange) {
    /*
     * answer = left + right
     *
     * answerRange.min <= left + right <= answerRange.max
     *
     * therefore:
     *
     * answerRange.min - left <= right
     * right <= answerRange.max - left
     */
    const min = Math.max(rightRange.min, answerRange.min - left);

    const max = Math.min(rightRange.max, answerRange.max - left);

    return min <= max ? { min, max } : null;
  },
};

/* -------------------------------------------------------------------------
 * Minus rules
 * ---------------------------------------------------------------------- */

/**
 * A subtraction can be performed without splitting the units
 * of the right operand.
 *
 * Examples:
 *
 *   35 - 12  -> 5 - 2  -> valid
 *   35 - 17  -> 5 - 7  -> invalid
 *
 *   56 - 34  -> 6 - 4  -> valid
 *   56 - 36  -> 6 - 6  -> valid
 *   56 - 38  -> 6 - 8  -> invalid
 *
 * A whole tenfold is a special case:
 *
 *   20 - 8   -> valid
 *   40 - 5   -> valid
 */
export const minusSumWithoutSplit: SumRule = {
  name: 'Minus sums without split',

  // Any left operand can be combined with some right operand (e.g. units 0),
  // so the leftUnits parameter of the SumRule signature is not needed here.
  canHaveValidRight() {
    return true;
  },

  isValid(left, right) {
    const leftUnits = left % 10;
    const rightUnits = right % 10;

    return leftUnits === 0 || rightUnits <= leftUnits;
  },

  countValidRights(left, rightRange) {
    const leftUnits = left % 10;

    /*
     * From a whole tenfold, any units value can be
     * subtracted without splitting.
     */
    if (leftUnits === 0) {
      return rightRange.max - rightRange.min + 1;
    }

    return countNumbersWithUnitsInRange(rightRange, {
      min: 0,
      max: leftUnits,
    });
  },

  findNthValidRight(left, rightRange, index) {
    const leftUnits = left % 10;

    if (leftUnits === 0) {
      return rightRange.min + index;
    }

    return findNthNumberWithUnitsInRange(
      rightRange,
      { min: 0, max: leftUnits },
      index,
    );
  },
};

/**
 * A subtraction requires splitting the units of the
 * right operand.
 *
 * Examples:
 *
 *   35 - 12  -> 5 - 2  -> invalid
 *   35 - 17  -> 5 - 7  -> valid
 *
 *   56 - 34  -> 6 - 4  -> invalid
 *   56 - 38  -> 6 - 8  -> valid
 *
 * A whole tenfold does not require splitting, so:
 *
 *   20 - 8   -> invalid
 *   40 - 5   -> invalid
 */
export const minusSumWithSplit: SumRule = {
  name: 'Minus sums with split',

  canHaveValidRight(leftUnits) {
    // Needs a units digit to borrow from (not 0),
    // and a right units digit that is larger (so not 9).
    return leftUnits !== 0 && leftUnits < 9;
  },

  isValid(left, right) {
    const leftUnits = left % 10;
    const rightUnits = right % 10;

    return leftUnits !== 0 && rightUnits > leftUnits;
  },

  countValidRights(left, rightRange) {
    const leftUnits = left % 10;

    /*
     * A whole tenfold never requires splitting.
     */
    if (leftUnits === 0) {
      return 0;
    }

    return countNumbersWithUnitsInRange(rightRange, {
      min: leftUnits + 1,
      max: 9,
    });
  },

  findNthValidRight(left, rightRange, index) {
    const leftUnits = left % 10;

    if (leftUnits === 0) {
      throw new Error('A whole tenfold cannot require a split.');
    }

    return findNthNumberWithUnitsInRange(
      rightRange,
      { min: leftUnits + 1, max: 9 },
      index,
    );
  },
};

/* -------------------------------------------------------------------------
 * Plus rules
 * ---------------------------------------------------------------------- */

/**
 * Addition without splitting.
 *
 * The units can be added directly without producing a carry:
 *
 *   35 + 12 -> 5 + 2 = 7  -> valid
 *   35 + 14 -> 5 + 4 = 9  -> valid
 *   35 + 17 -> 5 + 7 = 12 -> invalid
 */
export const plusSumWithoutSplit: SumRule = {
  name: 'Plus sums without split',

  // Any left operand can be combined with some right operand (e.g. units 0),
  // so the leftUnits parameter of the SumRule signature is not needed here.
  canHaveValidRight() {
    return true;
  },

  isValid(left, right) {
    return (left % 10) + (right % 10) <= 10;
  },

  countValidRights(left, rightRange) {
    const leftUnits = left % 10;

    return countNumbersWithUnitsInRange(rightRange, {
      min: 0,
      max: 10 - leftUnits,
    });
  },

  findNthValidRight(left, rightRange, index) {
    const leftUnits = left % 10;

    return findNthNumberWithUnitsInRange(
      rightRange,
      { min: 0, max: 10 - leftUnits },
      index,
    );
  },
};

/**
 * Addition with splitting.
 *
 * The units cannot be added directly because they produce
 * a carry into the tens:
 *
 *   35 + 17 -> 5 + 7 = 12 -> valid
 *   35 + 12 -> 5 + 2 = 7  -> invalid
 */
export const plusSumWithSplit: SumRule = {
  name: 'Plus sums with split',

  canHaveValidRight(leftUnits) {
    // The right units digit is at most 9, so the units
    // must be able to sum to more than 10.
    return leftUnits >= 2;
  },

  isValid(left, right) {
    return (left % 10) + (right % 10) > 10;
  },

  countValidRights(left, rightRange) {
    const leftUnits = left % 10;

    return countNumbersWithUnitsInRange(rightRange, {
      min: 11 - leftUnits,
      max: 9,
    });
  },

  findNthValidRight(left, rightRange, index) {
    const leftUnits = left % 10;

    return findNthNumberWithUnitsInRange(
      rightRange,
      { min: 11 - leftUnits, max: 9 },
      index,
    );
  },
};

/* -------------------------------------------------------------------------
 * Public functions
 * ---------------------------------------------------------------------- */

export function randomMinusSumWithoutSplit(
  sumParameters: SumRangeParameters,
): Sum {
  return randomArithmeticSum(sumParameters, subtraction, minusSumWithoutSplit);
}

export function randomMinusSumWithSplit(
  sumParameters: SumRangeParameters,
): Sum {
  return randomArithmeticSum(sumParameters, subtraction, minusSumWithSplit);
}

export function randomPlusSumWithoutSplit(
  sumParameters: SumRangeParameters,
): Sum {
  return randomArithmeticSum(sumParameters, addition, plusSumWithoutSplit);
}

export function randomPlusSumWithSplit(sumParameters: SumRangeParameters): Sum {
  return randomArithmeticSum(sumParameters, addition, plusSumWithSplit);
}

export function randomAdditionSubstractionSum(
  sumParameters: AdditionSubstractionSumParameters,
): Sum {
  if (sumParameters.operator === 'plus') {
    if (sumParameters.requireSplit) {
      return randomPlusSumWithSplit(sumParameters);
    } else {
      return randomPlusSumWithoutSplit(sumParameters);
    }
  } else if (sumParameters.operator === 'minus') {
    if (sumParameters.requireSplit) {
      return randomMinusSumWithSplit(sumParameters);
    } else {
      return randomMinusSumWithoutSplit(sumParameters);
    }
  } else {
    throw new UnexpectedValueError(sumParameters.operator);
  }
}

/* -------------------------------------------------------------------------
 * Left operand units restriction helpers
 * ---------------------------------------------------------------------- */

/** Sorted, de-duplicated, comma separated list of units digits. */
function describeUnits(units: readonly number[]): string {
  return [...new Set(units)].sort((a, b) => a - b).join(', ');
}

/**
 * Tells whether a left operand is allowed by the units digit restriction.
 *
 * Without a restriction every left operand is allowed.
 */
function isAllowedLeftOperand(
  left: number,
  allowedLeftUnits: readonly UnitsDigit[] | undefined,
): boolean {
  if (allowedLeftUnits === undefined) {
    return true;
  }

  return allowedLeftUnits.includes((left % 10) as UnitsDigit);
}

/**
 * Validates the units digit restriction. Call this once, before generating.
 *
 * Fails early, with a clear explanation, if the restriction makes it
 * impossible to ever create a sum:
 *
 *  - the list is empty or contains something that is not a digit 0-9
 *  - no number in the left range ends in an allowed digit
 *  - none of the digits that do occur can have a valid right operand
 *    for the rule (e.g. a split is required, but only whole tenfolds
 *    are allowed)
 *
 * Sums that are impossible because of the right or answer ranges are
 * still reported by the generic 'No valid sum exists' error.
 */
function assertAllowedLeftUnitsUsable(
  leftRange: NumberRange,
  allowedLeftUnits: readonly UnitsDigit[] | undefined,
  rule: SumRule,
): void {
  if (allowedLeftUnits === undefined) {
    return;
  }

  if (allowedLeftUnits.length === 0) {
    throw new RangeError(
      'AllowedLeftUnits must contain at least one units digit.',
    );
  }

  for (const units of allowedLeftUnits) {
    if (!Number.isInteger(units) || units < 0 || units > 9) {
      throw new RangeError(
        `AllowedLeftUnits may only contain the digits 0-9, but contained ${units}.`,
      );
    }
  }

  /*
   * The units digits cycle every 10 numbers, so looking at the first
   * 10 numbers of the range finds every digit that occurs in it.
   */
  const reachable = new Set<number>();

  for (
    let left = leftRange.min;
    left <= leftRange.max && left < leftRange.min + 10;
    left++
  ) {
    if (isAllowedLeftOperand(left, allowedLeftUnits)) {
      reachable.add(left % 10);
    }
  }

  if (reachable.size === 0) {
    throw new RangeError(
      `The left range ${leftRange.min}-${leftRange.max} contains no number ` +
        `ending in an allowed units digit (${describeUnits(allowedLeftUnits)}).`,
    );
  }

  if (![...reachable].some(units => rule.canHaveValidRight(units))) {
    throw new RangeError(
      `A '${rule.name}' sum cannot be created with these allowed left units ` +
        `digits in left range ${leftRange.min}-${leftRange.max}: the allowed ` +
        `left operands all end in the units digit(s) ` +
        `${describeUnits([...reachable])}, and none of those can have a ` +
        `valid right operand for this rule.`,
    );
  }
}

/* -------------------------------------------------------------------------
 * Numeric helpers
 * ---------------------------------------------------------------------- */

/**
 * Counts numbers in [min, max] whose units digit is between
 * minUnits and maxUnits, inclusive.
 */
function countNumbersWithUnitsInRange(
  range: NumberRange,
  unitsRange: NumberRange,
): number {
  if (range.min > range.max || unitsRange.min > unitsRange.max) {
    return 0;
  }

  return (
    countUpTo(range.max, unitsRange) - countUpTo(range.min - 1, unitsRange)
  );
}

/**
 * Counts numbers from 0 through value whose units digit
 * is between minUnits and maxUnits, inclusive.
 */
function countUpTo(value: number, unitsRange: NumberRange): number {
  if (value < 0) {
    return 0;
  }

  const fullBlocks = Math.floor((value + 1) / 10);

  const remainder = (value + 1) % 10;

  const unitsPerBlock = unitsRange.max - unitsRange.min + 1;

  const unitsInRemainder = Math.max(
    0,
    Math.min(remainder, unitsRange.max + 1) - unitsRange.min,
  );

  return fullBlocks * unitsPerBlock + unitsInRemainder;
}

/**
 * Finds the nth number in [min, max] whose units digit
 * is between minUnits and maxUnits, inclusive.
 *
 * index is zero-based.
 */
function findNthNumberWithUnitsInRange(
  range: NumberRange,
  unitsRange: NumberRange,
  index: number,
): number {
  let low = range.min;
  let high = range.max;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);

    const count = countNumbersWithUnitsInRange(
      { min: range.min, max: middle },
      unitsRange,
    );

    if (count > index) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }

  return low;
}
