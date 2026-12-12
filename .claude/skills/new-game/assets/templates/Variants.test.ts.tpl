import { get__Name__Variant, __camel__Variants } from './__Name__Variants';

test('__camel__Variants has expected keys', () => {
  expect(Object.keys(__camel__Variants)).toStrictEqual(__VARIANT_CODES__);
});

test('get__Name__Variant for aa', () => {
  const variant = get__Name__Variant('aa');
  expect(variant.variant).toBe('aa');
  expect(variant.mainCode).toBe('__CODE__');
  expect(variant.iconColor).toBe('__AA_COLOR__');
});

test('get__Name__Variant for unknown variant returns aa', () => {
  expect(get__Name__Variant('unknown')).toStrictEqual(get__Name__Variant('aa'));
});
