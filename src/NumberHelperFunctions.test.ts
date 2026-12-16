import {
  clamp,
  determineRequiredDigitOrDecimalSeparator,
  digitsInScaledNumber,
  numberDigitsInNumber,
  numberWithActiveDigits,
  numberWithActiveDigitsAndDecimalSeparator,
  scaledDigitAt,
  splitInContiguousRanges,
  splitInDigits,
} from './NumberHelperFunctions';

test(`number digits 0`, () => {
  expect(numberDigitsInNumber(0)).toBe(1);
});
test(`number digits single digit number != 0`, () => {
  expect(numberDigitsInNumber(5)).toBe(1);
});
test(`number digits two digit number, multiple of 10`, () => {
  expect(numberDigitsInNumber(50)).toBe(2);
});
test(`number digits two digit number, not a multiple of 10`, () => {
  expect(numberDigitsInNumber(79)).toBe(2);
});
test(`number digits five digit number`, () => {
  expect(numberDigitsInNumber(12345)).toBe(5);
});
test(`number digits number with many trailing zeros`, () => {
  expect(numberDigitsInNumber(1000000)).toBe(7);
});

test(`digits for 0`, () => {
  expect(splitInDigits(0)).toStrictEqual([0]);
});

test(`digits single digit number != 0`, () => {
  expect(splitInDigits(5)).toStrictEqual([5]);
});

test(`digits two digit number, not a multiple of 10`, () => {
  expect(splitInDigits(12)).toStrictEqual([1, 2]);
});

test(`digits two digit number, multiple of 10`, () => {
  expect(splitInDigits(20)).toStrictEqual([2, 0]);
});

test(`digits multi digit number`, () => {
  expect(splitInDigits(23456)).toStrictEqual([2, 3, 4, 5, 6]);
});

test(`digits number with many trailing zeros`, () => {
  expect(splitInDigits(10000)).toStrictEqual([1, 0, 0, 0, 0]);
});

test('Number with active digits for 0', () => {
  expect(numberWithActiveDigits(125, 0)).toEqual('');
});

test('Number with active digits - no zeros - 1 active Digit', () => {
  expect(numberWithActiveDigits(125, 1)).toEqual('1');
});

test('Number with active digits - no zeros - 2 active Digits', () => {
  expect(numberWithActiveDigits(125, 2)).toEqual('12');
});

test('Number with active digits - no zeros - max active Digits', () => {
  expect(numberWithActiveDigits(1256, 4)).toEqual('1256');
});

test('Number with active digits - no zeros - more than max active Digits', () => {
  expect(numberWithActiveDigits(1256, 6)).toEqual('1256');
});

test('Number with active digits - trailing zeros - 1 active digit', () => {
  expect(numberWithActiveDigits(1000, 1)).toEqual('1');
});

test('Number with active digits - trailing zeros - 2 active digits', () => {
  expect(numberWithActiveDigits(1000, 2)).toEqual('10');
});

test('Number with active digits - trailing zeros - max active digit', () => {
  expect(numberWithActiveDigits(1000, 4)).toEqual('1000');
});

test('Split in contiguous ranges - empty array', () => {
  expect(splitInContiguousRanges([])).toEqual([]);
});

test('Split in contiguous ranges - single number', () => {
  expect(splitInContiguousRanges([5])).toEqual([[5, 5]]);
});

test('Split in contiguous ranges - two numbers, not contiguous', () => {
  expect(splitInContiguousRanges([5, 7])).toEqual([
    [5, 5],
    [7, 7],
  ]);
});

test('Split in contiguous ranges - two numbers, contiguous', () => {
  expect(splitInContiguousRanges([5, 6])).toEqual([[5, 6]]);
});

test('Split in contiguous ranges - multiple numbers, mixed', () => {
  expect(splitInContiguousRanges([1, 6, 3, 5, 2, 8])).toEqual([
    [1, 3],
    [5, 6],
    [8, 8],
  ]);
});

test('Clamp - value inside the range', () => {
  expect(clamp(2, 0, 3)).toBe(2);
});

test('Clamp - value on the boundaries', () => {
  expect(clamp(0, 0, 3)).toBe(0);
  expect(clamp(3, 0, 3)).toBe(3);
});

test('Clamp - value below the range', () => {
  expect(clamp(-1, 0, 3)).toBe(0);
});

test('Clamp - value above the range', () => {
  expect(clamp(5, 0, 3)).toBe(3);
});

test('Digits in scaled number - no decimals', () => {
  expect(digitsInScaledNumber(125, 0)).toEqual({
    integerDigits: 3,
    decimalDigits: 0,
  });
});

test('Digits in scaled number - zero without decimals', () => {
  expect(digitsInScaledNumber(0, 0)).toEqual({
    integerDigits: 1,
    decimalDigits: 0,
  });
});

test('Digits in scaled number - integer part and decimals', () => {
  expect(digitsInScaledNumber(1234, 2)).toEqual({
    integerDigits: 2,
    decimalDigits: 2,
  });
});

test('Digits in scaled number - 0,333', () => {
  expect(digitsInScaledNumber(333, 3)).toEqual({
    integerDigits: 1,
    decimalDigits: 3,
  });
});

test('Digits in scaled number - leading zero in integer part (0,5)', () => {
  expect(digitsInScaledNumber(5, 1)).toEqual({
    integerDigits: 1,
    decimalDigits: 1,
  });
});

test('Digits in scaled number - leading zeros after the separator (0,05)', () => {
  expect(digitsInScaledNumber(5, 2)).toEqual({
    integerDigits: 1,
    decimalDigits: 2,
  });
});

test('Scaled digit at - all digits of 0,05', () => {
  expect([0, 1, 2].map(i => scaledDigitAt(5, 2, i))).toEqual([0, 0, 5]);
});

test('Scaled digit at - all digits of 12,5', () => {
  expect([0, 1, 2].map(i => scaledDigitAt(125, 1, i))).toEqual([1, 2, 5]);
});

test('Scaled digit at - trailing zeros of an integer', () => {
  expect([0, 1].map(i => scaledDigitAt(50, 0, i))).toEqual([5, 0]);
});

test('Scaled digit at - zero', () => {
  expect(scaledDigitAt(0, 0, 0)).toBe(0);
});

test('Scaled digit at - index too large', () => {
  expect(() => scaledDigitAt(5, 2, 3)).toThrow(RangeError);
});

test('Scaled digit at - negative index', () => {
  expect(() => scaledDigitAt(5, 2, -1)).toThrow(RangeError);
});

test('Required digit or separator - first digit', () => {
  expect(determineRequiredDigitOrDecimalSeparator(333, 3, 0, false)).toBe(0);
});

test('Required digit or separator - separator after integer digits', () => {
  expect(determineRequiredDigitOrDecimalSeparator(333, 3, 1, false)).toBe(
    'separator',
  );
});

test('Required digit or separator - first decimal', () => {
  expect(determineRequiredDigitOrDecimalSeparator(333, 3, 1, true)).toBe(3);
});

test('Required digit or separator - leading zero after the separator', () => {
  expect(determineRequiredDigitOrDecimalSeparator(5, 2, 1, true)).toBe(0);
  expect(determineRequiredDigitOrDecimalSeparator(5, 2, 2, true)).toBe(5);
});

test('Required digit or separator - last decimal', () => {
  expect(determineRequiredDigitOrDecimalSeparator(333, 3, 3, true)).toBe(3);
});

test('Required digit or separator - multiple integer digits', () => {
  expect(determineRequiredDigitOrDecimalSeparator(125, 1, 0, false)).toBe(1);
  expect(determineRequiredDigitOrDecimalSeparator(125, 1, 1, false)).toBe(2);
  expect(determineRequiredDigitOrDecimalSeparator(125, 1, 2, false)).toBe(
    'separator',
  );
});

test('Required digit or separator - no decimals, no separator', () => {
  expect(determineRequiredDigitOrDecimalSeparator(50, 0, 0, false)).toBe(5);
  expect(determineRequiredDigitOrDecimalSeparator(50, 0, 1, false)).toBe(0);
});

test('Required digit or separator - complete with decimals', () => {
  expect(() =>
    determineRequiredDigitOrDecimalSeparator(333, 3, 4, true),
  ).toThrow();
});

test('Required digit or separator - complete without decimals', () => {
  expect(() =>
    determineRequiredDigitOrDecimalSeparator(50, 0, 2, false),
  ).toThrow();
});

test('Number with active digits and separator - nothing visible', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(333, 3, 0, false, ',')).toBe(
    '',
  );
});

test('Number with active digits and separator - integer digits only', () => {
  expect(
    numberWithActiveDigitsAndDecimalSeparator(1234, 2, 1, false, ','),
  ).toBe('1');
});

test('Number with active digits and separator - all integer digits, separator hidden', () => {
  expect(
    numberWithActiveDigitsAndDecimalSeparator(1234, 2, 2, false, ','),
  ).toBe('12');
});

test('Number with active digits and separator - separator visible, no decimals yet', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(1234, 2, 2, true, ',')).toBe(
    '12,',
  );
});

test('Number with active digits and separator - some decimals', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(1234, 2, 3, true, ',')).toBe(
    '12,3',
  );
});

test('Number with active digits and separator - all digits', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(1234, 2, 4, true, ',')).toBe(
    '12,34',
  );
});

test('Number with active digits and separator - point as separator', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(333, 3, 4, true, '.')).toBe(
    '0.333',
  );
});

test('Number with active digits and separator - leading zeros after the separator', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(5, 2, 2, true, ',')).toBe(
    '0,0',
  );
  expect(numberWithActiveDigitsAndDecimalSeparator(5, 2, 3, true, ',')).toBe(
    '0,05',
  );
});

test('Number with active digits and separator - no decimals, separator never shown', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(50, 0, 2, true, ',')).toBe(
    '50',
  );
});

test('Number with active digits and separator - zero', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(0, 0, 1, false, ',')).toBe(
    '0',
  );
});

test('Number with active digits and separator - more digits than available is clamped', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(5, 2, 9, true, ',')).toBe(
    '0,05',
  );
});

test('Number with active digits and separator - negative digits is clamped', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(5, 2, -1, true, ',')).toBe(
    '',
  );
});

test('Number with active digits and separator - separator not shown before all integer digits', () => {
  expect(numberWithActiveDigitsAndDecimalSeparator(1234, 2, 1, true, ',')).toBe(
    '1',
  );
});

test('Number with active digits and separator - more digits than integer digits while separator hidden', () => {
  expect(
    numberWithActiveDigitsAndDecimalSeparator(1234, 2, 4, false, ','),
  ).toBe('12');
});
