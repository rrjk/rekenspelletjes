import {
  getFractionRepresentationsGameVariant,
  fractionRepresentationsGameVariants,
} from './FractionRepresentationsGameVariants';

test('fractionRepresentationsGameVariants has expected keys', () => {
  expect(Object.keys(fractionRepresentationsGameVariants)).toStrictEqual([
    'aa',
    'ab',
    'ac',
    'ad',
    'ae',
    'af',
    'ba',
    'bb',
    'bc',
    'bd',
    'be',
    'bf',
  ]);
});

test('getFractionRepresentationsGameVariant for aa', () => {
  const variant = getFractionRepresentationsGameVariant('aa');
  expect(variant.variant).toBe('aa');
  expect(variant.mainCode).toBe('AH');
  expect(variant.iconColor).toBe('blue');
  expect(variant.source).toBe('fraction');
  expect(variant.target).toBe('decimal');
  expect(variant.denominators).toStrictEqual([2, 4, 5, 8, 10]);
});

test.each([
  ['aa', 'fraction', 'decimal'],
  ['ab', 'fraction', 'percentage'],
  ['ac', 'decimal', 'fraction'],
  ['ad', 'decimal', 'percentage'],
  ['ae', 'percentage', 'fraction'],
  ['af', 'percentage', 'decimal'],
])('%s converts %s to %s', (code, source, target) => {
  const variant = getFractionRepresentationsGameVariant(code);
  expect(variant.source).toBe(source);
  expect(variant.target).toBe(target);
});

test('second level includes every denominator from 2 through 10', () => {
  expect(
    getFractionRepresentationsGameVariant('ba').denominators,
  ).toStrictEqual([2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('getFractionRepresentationsGameVariant for unknown variant returns aa', () => {
  expect(getFractionRepresentationsGameVariant('unknown')).toStrictEqual(
    getFractionRepresentationsGameVariant('aa'),
  );
});
