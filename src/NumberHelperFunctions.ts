/** Return number of decimal digits in number */
export type NumberRange = { min: number; max: number };

export function numberDigitsInNumber(nmbr: number): number {
  if (nmbr === 0) return 1;
  return Math.ceil(Math.log10(Math.abs(nmbr) + 1));
}

/** Split a number in digits */
export function splitInDigits(nmbr: number): number[] {
  const ret: number[] = [];
  const nmbrDigits = numberDigitsInNumber(nmbr);
  let rest = nmbr;
  while (rest !== 0) {
    const digit = rest % 10;
    rest = (rest - digit) / 10;
    ret.push(digit);
  }
  while (ret.length < nmbrDigits) ret.push(0);
  ret.reverse();
  return ret;
}

/** Active digits to number */
export function numberWithActiveDigits(
  nmbr: number,
  activeDigits: number,
): string {
  if (activeDigits === 0) return '';

  const maxNmbrDigits = numberDigitsInNumber(nmbr);
  if (activeDigits >= maxNmbrDigits) return `${nmbr}`;
  return `${Math.floor(nmbr / 10 ** (maxNmbrDigits - activeDigits))}`;
}

/** Determine the next required digit, given that a partial answer is already provided */
export function determineRequiredDigit(
  finalNumber: number,
  partialNumber: number | undefined,
) {
  if (finalNumber === partialNumber) {
    throw Error(
      `final (${finalNumber} and partialNumber (${partialNumber}) are equal in determineRequireDigit`,
    );
  }
  const numberDigitsFinalNumber = numberDigitsInNumber(finalNumber);
  const numberDigitsPartialNumber =
    partialNumber === undefined ? 0 : numberDigitsInNumber(partialNumber);

  const weightedPartialNumber =
    partialNumber === undefined
      ? 0
      : partialNumber *
        10 ** (numberDigitsFinalNumber - numberDigitsPartialNumber);
  const toDoNumber = finalNumber - weightedPartialNumber;
  const numberDigitsToDoNumber = numberDigitsInNumber(toDoNumber);
  const weightLeftDigitToDoNumber = 10 ** (numberDigitsToDoNumber - 1);
  const nextDigit = Math.floor(toDoNumber / weightLeftDigitToDoNumber);
  return nextDigit;
}

/**
 * Number of digits in a scaled number, split in the part before and after
 * the decimal separator. A scaled number is an integer that has to be divided
 * by 10^scaleExponent, e.g. 5 with scaleExponent 2 is 0,05. Leading zeros are
 * counted, so the integer part always has at least one digit.
 *
 * @param scaledValue - The scaled value, an integer >= 0.
 * @param scaleExponent - The power of ten the number is scaled with
 * (1 = tenths, 2 = hundredths, etc.).
 * @returns The number of integer digits and decimal digits. The decimal digits
 * are equal to scaleExponent.
 */
export function digitsInScaledNumber(
  scaledValue: number,
  scaleExponent: number,
): { integerDigits: number; decimalDigits: number } {
  const total = Math.max(numberDigitsInNumber(scaledValue), scaleExponent + 1);
  return { integerDigits: total - scaleExponent, decimalDigits: scaleExponent };
}

/**
 * Get one digit of a scaled number, counted from the left over all digits
 * (the decimal separator is not counted). Leading zeros are digits too.
 *
 * @example
 * // scaledValue 5, scaleExponent 2 is 0,05: index 0 and 1 give 0, index 2 gives 5
 *
 * @param scaledValue - The scaled value, an integer >= 0.
 * @param scaleExponent - The power of ten the number is scaled with.
 * @param index - Index of the digit, 0 being the leftmost digit.
 * @returns The digit.
 * @throws {RangeError} If index is outside the digits of the number.
 */
export function scaledDigitAt(
  scaledValue: number,
  scaleExponent: number,
  index: number,
): number {
  const { integerDigits, decimalDigits } = digitsInScaledNumber(
    scaledValue,
    scaleExponent,
  );
  const total = integerDigits + decimalDigits;
  if (index < 0 || index >= total) {
    throw new RangeError(`index ${index} is outside the ${total} digits`);
  }
  return Math.floor(scaledValue / 10 ** (total - 1 - index)) % 10;
}

/**
 * Like {@link determineRequiredDigit}, but for a scaled number that is typed
 * digit by digit including the decimal separator. Instead of the partial
 * number typed so far, it takes the number of digits typed, because a
 * partial number would lose leading zeros (0,05).
 *
 * @param scaledValue - The scaled value of the final number.
 * @param scaleExponent - The power of ten the number is scaled with.
 * @param visibleDigits - Number of digits typed so far, the separator not counted.
 * @param separatorVisible - Has the decimal separator been typed.
 * @returns The next digit, or 'separator' if the decimal separator is next.
 * @throws {Error} If the number is already complete, as in determineRequiredDigit.
 */
export function determineRequiredDigitOrDecimalSeparator(
  scaledValue: number,
  scaleExponent: number,
  visibleDigits: number,
  separatorVisible: boolean,
): number | 'separator' {
  const { integerDigits, decimalDigits } = digitsInScaledNumber(
    scaledValue,
    scaleExponent,
  );
  if (visibleDigits < integerDigits) {
    return scaledDigitAt(scaledValue, scaleExponent, visibleDigits);
  }
  if (decimalDigits > 0 && !separatorVisible) return 'separator';
  if (visibleDigits < integerDigits + decimalDigits) {
    return scaledDigitAt(scaledValue, scaleExponent, visibleDigits);
  }
  throw new Error(
    `scaledValue ${scaledValue} (scaleExponent ${scaleExponent}) is already complete in determineRequiredDigitOrDecimalSeparator`,
  );
}

/**
 * Like {@link numberWithActiveDigits}, but for a scaled number with a decimal
 * separator. Gives the visible part of the number, e.g. "0,0". Impossible
 * combinations are clamped instead of throwing: the separator is only shown
 * once all integer digits are visible, and decimal digits only once the
 * separator is shown.
 *
 * @param scaledValue - The scaled value, an integer >= 0 (e.g. 5 for 0,05).
 * @param scaleExponent - The power of ten the number is scaled with (e.g. 2 for 0,05).
 * @param visibleDigits - Number of digits to show, the separator not counted.
 * @param separatorVisible - Show the separator (only if scaleExponent > 0).
 * @param separator - The decimal separator to use, e.g. "," or ".".
 * @returns The visible text.
 */
export function numberWithActiveDigitsAndDecimalSeparator(
  scaledValue: number,
  scaleExponent: number,
  visibleDigits: number,
  separatorVisible: boolean,
  separator: string,
): string {
  const { integerDigits, decimalDigits } = digitsInScaledNumber(
    scaledValue,
    scaleExponent,
  );
  const activeInteger = Math.min(Math.max(visibleDigits, 0), integerDigits);
  const integerPart = Math.floor(scaledValue / 10 ** scaleExponent);
  let ret = numberWithActiveDigits(integerPart, activeInteger);

  const separatorShown =
    separatorVisible && decimalDigits > 0 && activeInteger === integerDigits;
  if (!separatorShown) return ret;
  ret += separator;

  const activeDecimals = Math.min(visibleDigits - integerDigits, decimalDigits);
  for (let i = 0; i < activeDecimals; i++) {
    ret += scaledDigitAt(scaledValue, scaleExponent, integerDigits + i);
  }
  return ret;
}

export function gcd(a: number, b: number): number {
  if (b === 0) return a;
  return gcd(b, a % b);
}

export function getRange(lowest: number, highest: number): number[];
export function getRange(range: NumberRange): number[];
export function getRange(
  lowestOrRange: number | NumberRange,
  highest?: number,
): number[] {
  let range: NumberRange;

  if (typeof lowestOrRange === 'object') {
    range = lowestOrRange;
  } else if (typeof lowestOrRange === 'number' && typeof highest === 'number') {
    range = { min: lowestOrRange, max: highest };
  } else {
    throw new Error(
      'Invalid arguments provided to getRange. Provide either a NumberRange or two numbers (lowest and highest).',
    );
  }
  const ret: number[] = [];
  for (let i = range.min; i <= range.max; i++) {
    ret.push(i);
  }
  return ret;
}

export function inRange(range: NumberRange, value: number): boolean {
  return value >= range.min && value <= range.max;
}

/*
export function getRange(lowest: number, highest: number): number[] {
  const ret: number[] = [];
  for (let i = lowest; i <= highest; i++) {
    ret.push(i);
  }
  return ret;
}
*/

export function splitInContiguousRanges(numbers: number[]): [number, number][] {
  if (numbers.length === 0) return [];
  const sortedNumbers = [...numbers].sort((a, b) => a - b);
  const ranges: [number, number][] = [];
  let rangeStart = sortedNumbers[0];
  let rangeEnd = sortedNumbers[0];

  for (let i = 1; i < sortedNumbers.length; i++) {
    const currentNumber = sortedNumbers[i];
    if (currentNumber === rangeEnd + 1) {
      // Extend the current range
      rangeEnd = currentNumber;
    } else {
      // Close the current range and start a new one
      ranges.push([rangeStart, rangeEnd]);
      rangeStart = currentNumber;
      rangeEnd = currentNumber;
    }
  }
  // Push the last range
  ranges.push([rangeStart, rangeEnd]);

  return ranges;
}

/**
 * Limit a value to a range.
 *
 * @param value - The value to limit.
 * @param min - The lowest allowed value.
 * @param max - The highest allowed value.
 * @returns value, or min or max if value is outside the range.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
