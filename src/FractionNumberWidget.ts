import { html, svg } from 'lit';
import type { HTMLTemplateResult, SVGTemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import { numberWithActiveDigitsAndDecimalSeparator } from './NumberHelperFunctions';
import { FractionWidgetBase } from './FractionWidgetBase';
import {
  expectedNumberAnswer,
  hasSeparatorSlot,
  resolveSlots,
} from './FractionAnswer';
import type { DecimalSeparator, NumberRepresentation } from './FractionAnswer';

/**
 * Shows a fraction as a decimal number or a percentage (rounded half up to
 * `maxDecimalDigits` decimals), to be filled in digit by
 * digit.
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

  /** Show the answer as a decimal number or as a percentage */
  @property()
  accessor representation: NumberRepresentation = 'decimal';

  /** The decimal separator to draw: ',' (Dutch) or '.' */
  @property()
  accessor decimalSeparator: DecimalSeparator = ',';

  /** Box shown as active (blue) */
  @property({ type: Boolean })
  accessor active = false;

  /**
   * Number of digits visible, counted over the whole number, the decimal
   * separator not counted. Clamped to the digits of the answer, and to the
   * integer digits as long as the separator is not visible.
   */
  @property({ type: Number })
  accessor visibleDigits = 0;

  /** Separator visible (only drawn once all integer digits are visible) */
  @property({ type: Boolean })
  accessor separatorVisible = false;

  /**
   * Maximum number of decimals in the answer (1 = tenths, 2 = hundredths,
   * etc.). -1 = default for the representation: 3 for a decimal number, 2 for
   * a percentage. The parent must pass the same value (or undefined for -1)
   * to `expectedNumberAnswer`.
   */
  @property({ type: Number })
  accessor maxDecimalDigits = -1;

  /** Integer slots in the box. -1 = from the answer, otherwise max(answer, slots) */
  @property({ type: Number })
  accessor integerSlots = -1;

  /** Decimal slots in the box. -1 = from the answer, otherwise max(answer, slots) */
  @property({ type: Number })
  accessor decimalSlots = -1;

  /** Width of the decimal separator in SVG coordinates (not as wide as a digit) */
  private get separatorWidth(): number {
    return this.decimalSeparator === ','
      ? FractionWidgetBase.commaWidth
      : FractionWidgetBase.periodWidth;
  }

  /**
   * Render the answer box with the visible characters, and the percent sign
   * for percentages.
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
    const slots = resolveSlots(answer, this.integerSlots, this.decimalSlots);
    const separatorSlot = hasSeparatorSlot(slots);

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

    // Geometry
    const margin = FractionWidgetBase.viewBoxMargin;
    const boxWidth =
      (slots.integer + slots.decimal) * FractionWidgetBase.digitWidth +
      (separatorSlot ? this.separatorWidth : 0) +
      2 * FractionWidgetBase.boxHorizontalMargin;
    const boxY =
      FractionNumberWidget.textBaseline +
      FractionWidgetBase.boxVerticalMargin -
      FractionWidgetBase.boxHeight;
    const isPercentage = this.representation === 'percentage';
    const percentWidth = isPercentage
      ? FractionWidgetBase.spaceWidth + FractionWidgetBase.percentWidth
      : 0;
    const totalWidth = boxWidth + percentWidth + 2 * margin;

    const rectClasses = {
      boxLine: true,
      activeFilled: this.active,
      notActiveFilled: !this.active,
    };

    const elements: SVGTemplateResult[] = [
      svg`<rect class="${classMap(rectClasses)}"
            x="${margin}" y="${boxY}"
            width="${boxWidth}" height="${FractionWidgetBase.boxHeight}" />`,
      svg`<text x="${margin + FractionWidgetBase.boxHorizontalMargin}"
            y="${FractionNumberWidget.textBaseline}">${text}</text>`,
    ];
    if (isPercentage) {
      elements.push(
        svg`<text x="${margin + boxWidth + FractionWidgetBase.spaceWidth}"
              y="${FractionNumberWidget.textBaseline}">%</text>`,
      );
    }

    return html`<svg
      viewBox="0 0 ${totalWidth} ${FractionNumberWidget.viewBoxHeight}"
      preserveAspectRatio="xMidYMid meet"
    >
      ${elements}
    </svg>`;
  }
}
