import { LitElement, css, unsafeCSS } from 'lit';
import type { CSSResultArray } from 'lit';
import { property } from 'lit/decorators.js';

import { Fraction } from './Fraction';
import { getColorInfo } from './Colors';
import { getTextWidth } from './StringHelperFunctions';

/**
 * Convert the `fraction` attribute (JSON) to a Fraction. Same conversion as
 * in FractionElement, where it is not exported.
 *
 * @param value - The attribute value, or null if the attribute is absent.
 * @returns The parsed fraction, or 3/4 if there is no attribute.
 */
export function convertFractionAttribute(value: string | null): Fraction {
  if (value !== null) return JSON.parse(value) as Fraction;
  return new Fraction(3, 4);
}

/** Font of the digits, used both to measure the characters and to draw them */
const FONT = '80px "Arial", sans-serif';

/**
 * Base class shared by fraction-bar-widget and fraction-number-widget.
 *
 * Note: the static metrics below are measured once at class load, as in
 * SimpleSumWidget. The font must be available at that moment to get
 * correct widths.
 */
export abstract class FractionWidgetBase extends LitElement {
  /** Margin around the content inside the SVG viewbox, in SVG coordinates */
  static viewBoxMargin = 5;
  /** Widths of the characters in SVG coordinates (the separator is not as wide as a digit) */
  static digitWidth = getTextWidth('0', FONT);
  static commaWidth = getTextWidth(',', FONT);
  static periodWidth = getTextWidth('.', FONT);
  static percentWidth = getTextWidth('%', FONT);
  static spaceWidth = getTextWidth(' ', FONT);

  /** Height of a digit in SVG coordinates */
  static digitHeight = 57;
  /** Horizontal space between the box borders and the digits inside, in SVG coordinates */
  static boxHorizontalMargin = 5;
  /** Vertical space between the box borders and the digits inside, in SVG coordinates */
  static boxVerticalMargin = 10;
  /** Height of a fill-in box, in SVG coordinates */
  static boxHeight =
    FractionWidgetBase.digitHeight + 2 * FractionWidgetBase.boxVerticalMargin;

  /** The fraction. Its numerator and denumerator are the expected answer */
  @property({ converter: convertFractionAttribute })
  accessor fraction: Fraction = new Fraction(1, 2);

  static get styles(): CSSResultArray {
    const blue = unsafeCSS(getColorInfo('blue').mainColorCode);
    const font = unsafeCSS(FONT);
    return [
      css`
        :host {
          display: block;
          container-type: size;
        }

        svg {
          width: 100%;
          height: 100%;
        }

        text {
          font: ${font};
        }

        rect {
          box-sizing: border-box;
        }

        .boxLine {
          stroke: var(--front-color, black);
          stroke-width: 2px;
        }

        .activeFilled {
          fill: ${blue};
          fill-opacity: 0.3;
        }

        .notActiveFilled {
          fill: transparent;
        }
      `,
    ];
  }
}
