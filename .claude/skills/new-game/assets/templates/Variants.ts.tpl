import type { Color } from '../Colors';

/** TODO(game): replace maxAnswer by the properties this game needs. */
interface __Name__VariantInfo {
  iconColor: Color;
  maxAnswer: number;
}

// Default: aa
const defaultVariant: __Name__VariantInfo = __DEFAULT_VARIANT__;

// Export for testing
export const __camel__Variants: Record<string, __Name__VariantInfo> = {
__VARIANT_ENTRIES__
};

export interface __Name__ExtendedVariantInfo extends __Name__VariantInfo {
  /** Resolved variant code, 'aa' in case an unknown variant was requested */
  variant: string;
  mainCode: string;
  description: string;
  iconText: string;
}

function determineMainCode(): string {
  return '__CODE__';
}

function createDescription(variantInfo: __Name__VariantInfo): string {
  // TODO(game): describe the variant in Dutch
  return `${__INSTRUCTION__} Antwoorden tot en met ${variantInfo.maxAnswer}.`;
}

export function get__Name__Variant(
  variant: string,
): __Name__ExtendedVariantInfo {
  const known = Object.hasOwn(__camel__Variants, variant);
  const variantInfo = known ? __camel__Variants[variant] : defaultVariant;

  return {
    ...variantInfo,
    variant: known ? variant : 'aa',
    mainCode: determineMainCode(),
    description: createDescription(variantInfo),
    // TODO(game): text shown in the icon, must distinguish the variants
    iconText: `+ ${variantInfo.maxAnswer}`,
  };
}
