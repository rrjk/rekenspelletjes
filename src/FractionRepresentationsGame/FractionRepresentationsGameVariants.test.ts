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
    'ag',
    'ah',
    'ai',
    'ba',
    'bb',
    'bc',
    'bd',
    'be',
    'bf',
    'bg',
    'bh',
    'bi',
  ]);
});

test('getFractionRepresentationsGameVariant for aa', () => {
  const variant = getFractionRepresentationsGameVariant('aa');
  expect(variant.variant).toBe('aa');
  expect(variant.mainCode).toBe('AH');
  expect(variant.iconColor).toBe('red');
  expect(variant.source).toBe('pie');
  expect(variant.target).toBe('fraction');
  expect(variant.denominators).toStrictEqual([2, 4, 5, 8, 10]);
});

test.each([
  ['aa', 'pie', 'fraction'],
  ['ab', 'pie', 'decimal'],
  ['ac', 'pie', 'percentage'],
  ['ad', 'fraction', 'decimal'],
  ['ae', 'fraction', 'percentage'],
  ['af', 'decimal', 'fraction'],
  ['ag', 'decimal', 'percentage'],
  ['ah', 'percentage', 'fraction'],
  ['ai', 'percentage', 'decimal'],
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
