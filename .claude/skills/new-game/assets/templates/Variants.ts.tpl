import type { Color } from '../Colors';

/** TODO(game): replace maxAnswer and document each real variant property. */
interface __Name__VariantInfo {
  /** Color used by the variant icon. */
  iconColor: Color;
  /** Maximum expected integer answer. */
  maxAnswer: number;
}

/** Default configuration used for the aa and unknown variants. */
const defaultVariant: __Name__VariantInfo = __DEFAULT_VARIANT__;

/** All variant configurations, exported for testing. */
export const __camel__Variants: Record<string, __Name__VariantInfo> = {
__VARIANT_ENTRIES__
};

/** Variant configuration enriched with UI and logger information. */
export interface __Name__ExtendedVariantInfo extends __Name__VariantInfo {
  /** Resolved variant code, 'aa' in case an unknown variant was requested */
  variant: string;
  mainCode: string;
  description: string;
  iconText: string;
}

/**
 * Get the game code recorded in statistics.
 *
 * @returns This game's registry code.
 */
function determineMainCode(): string {
  return '__CODE__';
}

/**
 * Create the Dutch description shown in dialogs and icons.
 *
 * @param variantInfo - Variant configuration to describe.
 * @returns Dutch variant description.
 */
function createDescription(variantInfo: __Name__VariantInfo): string {
  // TODO(game): describe the variant in Dutch
  return `${__INSTRUCTION__} Antwoorden tot en met ${variantInfo.maxAnswer}.`;
}

/**
 * Resolve a URL variant code and fall back to the default variant.
 *
 * @param variant - Variant code requested in the URL.
 * @returns Complete resolved configuration for the variant.
 */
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
