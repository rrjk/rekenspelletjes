import type { Color } from '../Colors';
import { Fraction } from '../Fraction';
import { UnexpectedValueError } from '../UnexpectedValueError';

/** Possible source or target representations in a conversion question. */
export type FractionGameRepresentation =
  | 'fraction'
  | 'decimal'
  | 'percentage'
  | 'pie';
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

/** Generated configuration for every registered variant code. */
export const fractionRepresentationsGameVariants: Record<
  string,
  FractionRepresentationsGameVariantInfo
> = {
  aa: {
    iconColor: 'red',
    level: 'selected',
    source: 'pie',
    target: 'fraction',
  },
  ab: {
    iconColor: 'orange',
    level: 'selected',
    source: 'pie',
    target: 'decimal',
  },
  ac: {
    iconColor: 'yellow',
    level: 'selected',
    source: 'pie',
    target: 'percentage',
  },
  ad: {
    iconColor: 'lime',
    level: 'selected',
    source: 'fraction',
    target: 'decimal',
  },
  ae: {
    iconColor: 'green',
    level: 'selected',
    source: 'fraction',
    target: 'percentage',
  },
  af: {
    iconColor: 'cyan',
    level: 'selected',
    source: 'decimal',
    target: 'fraction',
  },
  ag: {
    iconColor: 'blue',
    level: 'selected',
    source: 'decimal',
    target: 'percentage',
  },
  ah: {
    iconColor: 'purple',
    level: 'selected',
    source: 'percentage',
    target: 'fraction',
  },
  ai: {
    iconColor: 'magenta',
    level: 'selected',
    source: 'percentage',
    target: 'decimal',
  },
  ba: {
    iconColor: 'maroon',
    level: 'all',
    source: 'pie',
    target: 'fraction',
  },
  bb: {
    iconColor: 'pink',
    level: 'all',
    source: 'pie',
    target: 'decimal',
  },
  bc: {
    iconColor: 'brown',
    level: 'all',
    source: 'pie',
    target: 'percentage',
  },
  bd: {
    iconColor: 'apricot',
    level: 'all',
    source: 'fraction',
    target: 'decimal',
  },
  be: {
    iconColor: 'olive',
    level: 'all',
    source: 'fraction',
    target: 'percentage',
  },
  bf: {
    iconColor: 'beige',
    level: 'all',
    source: 'decimal',
    target: 'fraction',
  },
  bg: {
    iconColor: 'mint',
    level: 'all',
    source: 'decimal',
    target: 'percentage',
  },
  bh: {
    iconColor: 'teal',
    level: 'all',
    source: 'percentage',
    target: 'fraction',
  },
  bi: {
    iconColor: 'navy',
    level: 'all',
    source: 'percentage',
    target: 'decimal',
  },
};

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
  pie: 'de cirkel',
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
  let denominatorText = '';
  switch (variantInfo.level) {
    case 'selected':
      denominatorText = 'Noemers: 2, 4, 5, 8 en 10.';
      break;
    case 'all':
      denominatorText = 'Noemers: 2 tot en met 10.';
      break;
    default:
      throw new UnexpectedValueError(variantInfo.level);
  }
  let targetText = '';
  switch (variantInfo.target) {
    case 'fraction':
      if (variantInfo.source === 'pie') targetText = 'een breuk';
      else targetText = 'een vereenvoudigde breuk';
      break;
    case 'decimal':
      targetText = 'een decimaal getal';
      break;
    case 'percentage':
      targetText = 'een percentage';
      break;
    case 'pie':
      throw new RangeError('Target representation may never be pie');
    default:
      throw new UnexpectedValueError(variantInfo.target);
  }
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
  switch (variantInfo.level) {
    case 'selected':
      return new Fraction(2, 4);
    case 'all':
      return new Fraction(4, 6);
  }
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
  const variantResolved = known ? variant : 'aa';
  const variantInfo = fractionRepresentationsGameVariants[variantResolved];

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
