import type { Color } from '../Colors';
import { Fraction } from '../Fraction';

/** Possible source or target representations in a conversion question. */
export type FractionGameRepresentation = 'fraction' | 'decimal' | 'percentage';
/** Available difficulty levels for fraction denominators. */
export type FractionGameLevel = 'selected' | 'all';

/** Base configuration shared by all game variants. */
interface FractionRepresentationsGameVariantInfo {
  /** Color used by the variant icon. */
  iconColor: Color;
  /** Denominator difficulty level. */
  level: FractionGameLevel;
  /** Representation shown as the source. */
  source: FractionGameRepresentation;
  /** Representation required as the answer. */
  target: FractionGameRepresentation;
}

/** Default configuration used for an unknown variant or the aa variant. */
const defaultVariant: FractionRepresentationsGameVariantInfo = {
  iconColor: 'blue',
  level: 'selected',
  source: 'fraction',
  target: 'decimal',
};

/** All six directed conversions between the three representations. */
const conversions: readonly Pick<
  FractionRepresentationsGameVariantInfo,
  'source' | 'target'
>[] = [
  { source: 'fraction', target: 'decimal' },
  { source: 'fraction', target: 'percentage' },
  { source: 'decimal', target: 'fraction' },
  { source: 'decimal', target: 'percentage' },
  { source: 'percentage', target: 'fraction' },
  { source: 'percentage', target: 'decimal' },
];

/** Icon colors keyed by the twelve two-letter variant codes. */
const colors: Record<string, Color> = {
  aa: 'blue',
  ab: 'green',
  ac: 'orange',
  ad: 'red',
  ae: 'purple',
  af: 'cyan',
  ba: 'pink',
  bb: 'yellow',
  bc: 'teal',
  bd: 'lime',
  be: 'maroon',
  bf: 'navy',
};

/** Generated configuration for every registered variant code. */
export const fractionRepresentationsGameVariants: Record<
  string,
  FractionRepresentationsGameVariantInfo
> = Object.fromEntries(
  (['a', 'b'] as const).flatMap((section, sectionIndex) =>
    conversions.map((conversion, conversionIndex) => {
      const code = `${section}${String.fromCharCode(97 + conversionIndex)}`;
      return [
        code,
        {
          iconColor: colors[code],
          level: sectionIndex === 0 ? 'selected' : 'all',
          ...conversion,
        },
      ];
    }),
  ),
);

/** Variant configuration enriched with UI and logger information. */
export interface FractionRepresentationsGameExtendedVariantInfo
  extends FractionRepresentationsGameVariantInfo {
  /** Resolved variant code, 'aa' in case an unknown variant was requested */
  variant: string;
  mainCode: string;
  description: string;
  /** Allowed denominators for questions in this variant. */
  denominators: number[];
  exampleFraction: Fraction;
}

/**
 * Get the game code recorded in statistics.
 *
 * @returns This game's registry code.
 */
function determineMainCode(): string {
  return 'AH';
}

/** Dutch names of representations, grammatically used after "de". */
const representationNames: Record<FractionGameRepresentation, string> = {
  fraction: 'de breuk',
  decimal: 'het decimale getal',
  percentage: 'het percentage',
};

/**
 * Create the Dutch description shown in dialogs and icons.
 *
 * @param variantInfo - Variant configuration to describe.
 * @returns Dutch description of the source, target and level.
 */
function createDescription(
  variantInfo: FractionRepresentationsGameVariantInfo,
): string {
  const denominatorText =
    variantInfo.level === 'selected'
      ? 'Noemers: 2, 4, 5, 8 en 10.'
      : 'Noemers: 2 tot en met 10.';
  const targetText =
    variantInfo.target === 'fraction'
      ? 'een vereenvoudigde breuk'
      : variantInfo.target === 'decimal'
        ? 'een decimaal getal'
        : 'een percentage';
  return `Zet ${representationNames[variantInfo.source]} om naar ${targetText}. ${denominatorText}`;
}

/**
 * Create example fraction
 *
 * @param variantInfo - Variant configuration to base example fraction on
 * @return Example fraction
 */
function createExampleFraction(
  variantInfo: FractionRepresentationsGameVariantInfo,
): Fraction {
  if (variantInfo.level === 'selected') return new Fraction(1, 4);
  return new Fraction(1, 3);
}

/**
 * Resolve a URL variant code and fall back to the default variant.
 *
 * @param variant - Variant code requested in the URL.
 * @returns Complete resolved configuration for the variant.
 */
export function getFractionRepresentationsGameVariant(
  variant: string,
): FractionRepresentationsGameExtendedVariantInfo {
  const known = Object.hasOwn(fractionRepresentationsGameVariants, variant);
  const variantInfo = known
    ? fractionRepresentationsGameVariants[variant]
    : defaultVariant;

  return {
    ...variantInfo,
    variant: known ? variant : 'aa',
    mainCode: determineMainCode(),
    description: createDescription(variantInfo),
    exampleFraction: createExampleFraction(variantInfo),
    denominators:
      variantInfo.level === 'selected'
        ? [2, 4, 5, 8, 10]
        : [2, 3, 4, 5, 6, 7, 8, 9, 10],
  };
}
