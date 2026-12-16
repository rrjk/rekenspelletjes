import { css, html, svg } from 'lit';
import type {
  CSSResultArray,
  HTMLTemplateResult,
  SVGTemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import {
  digitsInScaledNumber,
  numberWithActiveDigitsAndDecimalSeparator,
} from './NumberHelperFunctions';
import { FractionWidgetBase } from './FractionWidgetBase';
import {
  expectedNumberAnswer,
  hasSeparatorSlot,
  resolveSlots,
} from './FractionAnswer';
import type {
  DecimalSeparator,
  NumberAnswer,
  NumberRepresentation,
} from './FractionAnswer';

/** The SVG elements of a number and the width of its content in SVG coordinates */
type RenderedNumber = {
  elements: SVGTemplateResult[];
  contentWidth: number;
};

/**
 * Shows a fraction as a decimal number or a percentage (rounded half up to
 * `maxDecimalDigits` decimals), either to be filled in digit by digit, or as
 * a given number (`fillIn` = 'none').
 *
 * Pure display: the parent owns the progress and uses `advance` from
 * FractionAnswer.ts to validate typed keys. Only the characters that are
 * visible are drawn, left aligned, so nothing moves while typing.
 */
@customElement('fraction-number-widget')
export class FractionNumberWidget extends FractionWidgetBase {
  /** Height of the SVG viewbox in SVG coordinates */
  static viewBoxHeight = 100;
  /** Baseline of the text in SVG coordinates */
  static textBaseline = 80;
  /** Space between the number or box and the percent sign in SVG coordinates */
  static percentSignGap = FractionWidgetBase.boxHorizontalMargin;

  /** Show the answer as a decimal number or as a percentage */
  @property()
  accessor representation: NumberRepresentation = 'decimal';

  /** The decimal separator to draw: ',' (Dutch) or '.' */
  @property()
  accessor decimalSeparator: DecimalSeparator = ',';

  /**
   * Is the number to be filled in by the player ('answer'), or is it given
   * ('none')? A given number is drawn completely, as plain text without a
   * box. `active`, `visibleDigits`, `separatorVisible`, `integerSlots` and
   * `decimalSlots` are then ignored.
   */
  @property()
  accessor fillIn: 'answer' | 'none' = 'answer';

  /** Box shown as active (blue). Ignored if fillIn is 'none' */
  @property({ type: Boolean })
  accessor active = false;

  /**
   * Number of digits visible, counted over the whole number, the decimal
   * separator not counted. Clamped to the digits of the answer, and to the
   * integer digits as long as the separator is not visible. Ignored if
   * fillIn is 'none'.
   */
  @property({ type: Number })
  accessor visibleDigits = 0;

  /** Separator visible (only drawn once all integer digits are visible). Ignored if fillIn is 'none' */
  @property({ type: Boolean })
  accessor separatorVisible = false;

  /**
   * Maximum number of decimals in the answer (1 = tenths, 2 = hundredths,
   * etc.). -1 = default for the representation: 3 for a decimal number, 1 for
   * a percentage. The parent must pass the same value (or undefined for -1)
   * to `expectedNumberAnswer`.
   */
  @property({ type: Number })
  accessor maxDecimalDigits = -1;

  /** Integer slots in the box. -1 = from the answer, otherwise max(answer, slots). Ignored if fillIn is 'none' */
  @property({ type: Number })
  accessor integerSlots = -1;

  /** Decimal slots in the box. -1 = from the answer, otherwise max(answer, slots). Ignored if fillIn is 'none' */
  @property({ type: Number })
  accessor decimalSlots = -1;

  /** Width of the decimal separator in SVG coordinates (not as wide as a digit) */
  private get separatorWidth(): number {
    return this.decimalSeparator === ','
      ? FractionWidgetBase.commaWidth
      : FractionWidgetBase.periodWidth;
  }

  /**
   * Render the answer box with the characters that are visible.
   *
   * @param answer - The expected answer.
   * @returns The SVG elements and the width of the box in SVG coordinates.
   */
  private renderAnswerBox(answer: NumberAnswer): RenderedNumber {
    const margin = FractionWidgetBase.viewBoxMargin;
    const baseline = FractionNumberWidget.textBaseline;
    const slots = resolveSlots(answer, this.integerSlots, this.decimalSlots);

    // Impossible states are clamped inside the helper instead of throwing,
    // as SimpleSumWidget does. Everything is one left-aligned string, so
    // nothing moves while typing.
    const text = numberWithActiveDigitsAndDecimalSeparator(
      answer.scaledValue,
      answer.scaleExponent,
      this.visibleDigits,
      this.separatorVisible,
      this.decimalSeparator,
    );

    const width =
      (slots.integer + slots.decimal) * FractionWidgetBase.digitWidth +
      (hasSeparatorSlot(slots) ? this.separatorWidth : 0) +
      2 * FractionWidgetBase.boxHorizontalMargin;
    const boxY =
      baseline +
      FractionWidgetBase.boxVerticalMargin -
      FractionWidgetBase.boxHeight;
    const rectClasses = {
      boxLine: true,
      activeFilled: this.active,
      notActiveFilled: !this.active,
    };

    return {
      contentWidth: width,
      elements: [
        svg`<rect class="${classMap(rectClasses)}"
              x="${margin}" y="${boxY}"
              width="${width}" height="${FractionWidgetBase.boxHeight}" />`,
        svg`<text x="${margin + FractionWidgetBase.boxHorizontalMargin}"
              y="${baseline}">${text}</text>`,
      ],
    };
  }

  /**
   * Render a given number: all characters as plain text, without a box.
   *
   * @param answer - The number to show.
   * @returns The SVG elements and the width of the text in SVG coordinates.
   */
  private renderGivenNumber(answer: NumberAnswer): RenderedNumber {
    const { integerDigits, decimalDigits } = digitsInScaledNumber(
      answer.scaledValue,
      answer.scaleExponent,
    );
    const text = numberWithActiveDigitsAndDecimalSeparator(
      answer.scaledValue,
      answer.scaleExponent,
      integerDigits + decimalDigits,
      true,
      this.decimalSeparator,
    );
    const width =
      (integerDigits + decimalDigits) * FractionWidgetBase.digitWidth +
      (decimalDigits > 0 ? this.separatorWidth : 0);

    return {
      contentWidth: width,
      elements: [
        svg`<text x="${FractionWidgetBase.viewBoxMargin}"
              y="${FractionNumberWidget.textBaseline}">${text}</text>`,
      ],
    };
  }

  /**
   * Render the percent sign.
   *
   * @param x - Left side of the sign in SVG coordinates.
   * @returns The SVG element.
   */
  private renderPercentSign(x: number): SVGTemplateResult {
    return svg`<text x="${x}" y="${FractionNumberWidget.textBaseline}">%</text>`;
  }

  /**
   * Render the number: as an answer box with the visible characters if it is
   * filled in, or as plain text with all characters if it is given. Followed
   * by the percent sign for percentages.
   *
   * @returns The SVG template.
   * @throws {RangeError} If the fraction is invalid, see `assertValidFraction`.
   */
  render(): HTMLTemplateResult {
    const answer = expectedNumberAnswer(
      this.fraction,
      this.representation,
      this.maxDecimalDigits < 0 ? undefined : this.maxDecimalDigits,
    );
    const { contentWidth, elements } =
      this.fillIn === 'answer'
        ? this.renderAnswerBox(answer)
        : this.renderGivenNumber(answer);

    const margin = FractionWidgetBase.viewBoxMargin;
    const { percentSignGap } = FractionNumberWidget;
    const isPercentage = this.representation === 'percentage';
    if (isPercentage) {
      elements.push(
        this.renderPercentSign(margin + contentWidth + percentSignGap),
      );
    }
    const percentWidth = isPercentage
      ? percentSignGap + FractionWidgetBase.percentWidth
      : 0;
    const totalWidth = contentWidth + percentWidth + 2 * margin;

    return html`<svg
      viewBox="0 0 ${totalWidth} ${FractionNumberWidget.viewBoxHeight}"
      preserveAspectRatio="xMidYMid meet"
    >
      ${elements}
    </svg>`;
  }

  /** Styles of the base class plus bar specific styles */
  static get styles(): CSSResultArray {
    return [
      ...super.styles,
      css`
        text {
          fill: var(--front-color, black);
        }
      `,
    ];
  }
}
