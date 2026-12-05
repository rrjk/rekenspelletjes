import { Color } from '../Colors';
import { Operator } from '../Operator';
import { UnexpectedValueError } from '../UnexpectedValueError';

export type Decade = 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90;

export type LeftOperandRange = 'decadeOnly' | 'all' | 'allButDecade';

interface AdditionSubstractionWithinDecadeGameVariantInfo {
  iconColor: Color;
  decades: Decade[];
  operators: Operator[];
  leftOperandRange: LeftOperandRange;
}

const defaultVariant: AdditionSubstractionWithinDecadeGameVariantInfo = {
  iconColor: 'red',
  decades: [0],
  operators: ['plus'],
  leftOperandRange: 'all',
};

export const additionSubstractionWithinDecadeGameVariants = {
  // Section 1: Sommen tot de 10 (decade 0)
  aa: defaultVariant,
  ab: {
    iconColor: 'orange',
    decades: [0],
    operators: ['minus'],
    leftOperandRange: 'all',
  },
  ac: {
    iconColor: 'yellow',
    decades: [0],
    operators: ['plus', 'minus'],
    leftOperandRange: 'all',
  },
  // Section 2: Sommen van 10 tot 20 (decade 10)
  ba: {
    iconColor: 'lime',
    decades: [10],
    operators: ['plus'],
    leftOperandRange: 'all',
  },
  bb: {
    iconColor: 'green',
    decades: [10],
    operators: ['minus'],
    leftOperandRange: 'all',
  },
  bc: {
    iconColor: 'cyan',
    decades: [10],
    operators: ['plus', 'minus'],
    leftOperandRange: 'all',
  },
  // Section 3: Sommen tot de 100 (all decades)
  ca: {
    iconColor: 'pink',
    decades: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90],
    operators: ['plus'],
    leftOperandRange: 'all',
  },
  cb: {
    iconColor: 'apricot',
    decades: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90],
    operators: ['minus'],
    leftOperandRange: 'all',
  },
  cc: {
    iconColor: 'beige',
    decades: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90],
    operators: ['plus', 'minus'],
    leftOperandRange: 'all',
  },
  // Section 4: Sommen die beginnen met 10
  da: {
    iconColor: 'fuchsiaFlame',
    decades: [10],
    operators: ['plus'],
    leftOperandRange: 'decadeOnly',
  },
  db: {
    iconColor: 'brilliantAzure',
    decades: [0],
    operators: ['minus'],
    leftOperandRange: 'decadeOnly',
  },
} as const satisfies Record<
  string,
  AdditionSubstractionWithinDecadeGameVariantInfo
>;

export type AdditionSubstractionWithinDecadeGameVariantKey =
  keyof typeof additionSubstractionWithinDecadeGameVariants;

export const getAdditionSubstractionWithinDecadeGameVariantKeys = Object.keys(
  additionSubstractionWithinDecadeGameVariants,
) as AdditionSubstractionWithinDecadeGameVariantKey[];

export function isAdditionSubstractionWithinDecadeGameVariantKey(
  key: string,
): key is AdditionSubstractionWithinDecadeGameVariantKey {
  return Object.hasOwn(additionSubstractionWithinDecadeGameVariants, key);
}

export interface AdditionSubstractionWithinDecadeGameExtendedVariantInfo
  extends AdditionSubstractionWithinDecadeGameVariantInfo {
  mainCode: string;
  description: string;
  exampleSums: {
    text1: string;
    text2: string;
  };
}

function determineMainCode(): string {
  return 'A';
}

export function getExampleSums(
  variantInfo: AdditionSubstractionWithinDecadeGameVariantInfo,
): {
  text1: string;
  text2: string;
} {
  const decade = variantInfo.decades[0];
  const hasPlus = variantInfo.operators.includes('plus');
  const hasMinus = variantInfo.operators.includes('minus');

  let text1 = '';
  let text2 = '';

  if (
    variantInfo.leftOperandRange === 'all' ||
    variantInfo.leftOperandRange === 'allButDecade'
  ) {
    if (variantInfo.decades.length === 1) {
      if (decade === 0) {
        if (hasPlus) text1 = '3+4';
        if (hasMinus) {
          if (text1 === '') text1 = '7-5';
          else text2 = '7-5';
        }
      } else if (decade === 10) {
        if (hasPlus) text1 = '13+4';
        if (hasMinus) {
          if (text1 === '') text1 = '17-5';
          else text2 = '17-5';
        }
      }
    } else {
      // All decades (0-90)
      if (hasPlus) text1 = '43+4';
      if (hasMinus) {
        if (text1 === '') text1 = '37-5';
        else text2 = '37-5';
      }
    }
  } else if (variantInfo.leftOperandRange === 'decadeOnly') {
    if (variantInfo.decades.length === 1) {
      if (decade === 0) {
        if (hasPlus) text1 = '0+4';
        if (hasMinus) {
          if (text1 === '') text1 = '10-5';
          else text2 = '10-5';
        }
      } else if (decade === 10) {
        if (hasPlus) text1 = '10+4';
        if (hasMinus) {
          if (text1 === '') text1 = '20-5';
          else text2 = '20-5';
        }
      }
    } else {
      // All decades (0-90)
      if (hasPlus) text1 = '40+4';
      if (hasMinus) {
        if (text1 === '') text1 = '30-5';
        else text2 = '30-5';
      }
    }
  } else {
    throw new UnexpectedValueError(variantInfo.leftOperandRange);
  }

  return { text1, text2 };
}

function createDescription(
  variantInfo: AdditionSubstractionWithinDecadeGameVariantInfo,
): string {
  const { text1, text2 } = getExampleSums(variantInfo);

  if (text2 === '') {
    return `Sommen als ${text1}`;
  } else {
    return `Sommen als ${text1} en ${text2}`;
  }
}

/** Get the game variant info for AdditionSubstractionWithinDecadeGame given a variant code.
 * If variant is not a valid variant, the variant info for the first variant is returned.
 * @param variant - variant code as string
 * @returns variant info.
 */
export function getAdditionSubstractionWithinDecadeGameVariant(
  variant: string,
): AdditionSubstractionWithinDecadeGameExtendedVariantInfo {
  let variantToUse: AdditionSubstractionWithinDecadeGameVariantKey =
    getAdditionSubstractionWithinDecadeGameVariantKeys[0];
  if (isAdditionSubstractionWithinDecadeGameVariantKey(variant))
    variantToUse = variant;
  const variantInfo =
    additionSubstractionWithinDecadeGameVariants[variantToUse];
  return {
    ...variantInfo,
    mainCode: determineMainCode(),
    description: createDescription(variantInfo),
    exampleSums: getExampleSums(variantInfo),
  };
}
