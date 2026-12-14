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
export type FractionSet = 'fractionSet1' | 'fractionSet2';

/** Base configuration shared by fractionSet2 game variants. */
interface FractionRepresentationsGameVariantInfo {
  /** Color used by the variant icon. */
  iconColor: Color;
  /** Denominator difficulty level. */
  fractionSet: FractionSet;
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
    fractionSet: 'fractionSet1',
    source: 'pie',
    target: 'fraction',
  },
  ab: {
    iconColor: 'orange',
    fractionSet: 'fractionSet1',
    source: 'pie',
    target: 'decimal',
  },
  ac: {
    iconColor: 'yellow',
    fractionSet: 'fractionSet1',
    source: 'pie',
    target: 'percentage',
  },
  ad: {
    iconColor: 'lime',
    fractionSet: 'fractionSet1',
    source: 'fraction',
    target: 'decimal',
  },
  ae: {
    iconColor: 'green',
    fractionSet: 'fractionSet1',
    source: 'fraction',
    target: 'percentage',
  },
  af: {
    iconColor: 'cyan',
    fractionSet: 'fractionSet1',
    source: 'decimal',
    target: 'fraction',
  },
  ag: {
    iconColor: 'blue',
    fractionSet: 'fractionSet1',
    source: 'decimal',
    target: 'percentage',
  },
  ah: {
    iconColor: 'purple',
    fractionSet: 'fractionSet1',
    source: 'percentage',
    target: 'fraction',
  },
  ai: {
    iconColor: 'magenta',
    fractionSet: 'fractionSet1',
    source: 'percentage',
    target: 'decimal',
  },
  bd: {
    iconColor: 'apricot',
    fractionSet: 'fractionSet2',
    source: 'fraction',
    target: 'decimal',
  },
  be: {
    iconColor: 'olive',
    fractionSet: 'fractionSet2',
    source: 'fraction',
    target: 'percentage',
  },
  bf: {
    iconColor: 'beige',
    fractionSet: 'fractionSet2',
    source: 'decimal',
    target: 'fraction',
  },
  bg: {
    iconColor: 'mint',
    fractionSet: 'fractionSet2',
    source: 'decimal',
    target: 'percentage',
  },
  bh: {
    iconColor: 'teal',
    fractionSet: 'fractionSet2',
    source: 'percentage',
    target: 'fraction',
  },
  bi: {
    iconColor: 'navy',
    fractionSet: 'fractionSet2',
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
  /** fractionSet2owed denominators for questions in this variant. */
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

/** Dutch names of representations, grammaticfractionSet2y used after "de". */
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
  switch (variantInfo.fractionSet) {
    case 'fractionSet1':
      denominatorText = 'Noemers: 2, 3, 4, 5, en 10.';
      break;
    case 'fractionSet2':
      denominatorText = 'Noemers: 2, 3, 4, 5, 8, 10, 20, 100';
      break;
    default:
      throw new UnexpectedValueError(variantInfo.fractionSet);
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
  switch (variantInfo.fractionSet) {
    case 'fractionSet1':
      return new Fraction(2, 4);
    case 'fractionSet2':
      return new Fraction(3, 20);
  }
  if (variantInfo.fractionSet === 'fractionSet1') return new Fraction(1, 4);
  return new Fraction(1, 3);
}

export function getDenominators(fractionSet: FractionSet) {
  switch (fractionSet) {
    case 'fractionSet1':
      return [2, 3, 4, 5, 10];
    case 'fractionSet2':
      return [2, 3, 4, 5, 8, 20, 100];
    default:
      throw new UnexpectedValueError(fractionSet);
  }
}

/**
 * Resolve a URL variant code to the variant.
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
    denominators: getDenominators(variantInfo.fractionSet),
  };
}
