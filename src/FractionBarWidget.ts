import { html, css, svg } from 'lit';
import type {
  CSSResultArray,
  HTMLTemplateResult,
  SVGTemplateResult,
} from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import {
  clamp,
  numberDigitsInNumber,
  numberWithActiveDigits,
} from './NumberHelperFunctions';
import { FractionWidgetBase } from './FractionWidgetBase';
import { assertValidFraction } from './FractionAnswer';

/** A part of a fraction with a fraction bar */
export type BarPart = 'numerator' | 'denumerator';

/**
 * Shows a fraction with a fraction bar, with the numerator and/or
 * denumerator to be filled in digit by digit, or with neither (fillIn =
 * 'none') to show a given fraction. Pure display: the parent owns
 * the visible digit counts and checks keys against fraction.numerator and
 * fraction.denumerator (exact comparison, not Fraction.equal).
 */
@customElement('fraction-bar-widget')
export class FractionBarWidget extends FractionWidgetBase {
  /** Space between a box and the bar in SVG coordinates */
  static barGap = 6;
  /** Thickness of the fraction bar in SVG coordinates */
  static barThickness = 5;
  /** How far the bar extends beyond the widest box in SVG coordinates */
  static barOverhang = 10;

  /**
   * Which parts the player fills in. A part that is not filled in is given
   * and printed completely, as plain text. 'none' means that both parts are
   * given, so there is nothing to fill in (and activeField must be 'none').
   */
  @property()
  accessor fillIn: 'numerator' | 'denumerator' | 'both' | 'none' = 'both';

  /** The single box being typed in. Must be part of fillIn, else RangeError */
  @property()
  accessor activeField: BarPart | 'none' = 'none';

  /** Digits of the expected numerator visible (ignored if not in fillIn) */
  @property({ type: Number })
  accessor visibleDigitsNumerator = 0;

  /** Digits of the expected denumerator visible (ignored if not in fillIn) */
  @property({ type: Number })
  accessor visibleDigitsDenominator = 0;

  /** Minimal digit slots in the numerator box. -1 = from the fraction, otherwise max(actual, min) */
  @property({ type: Number })
  accessor minDigitsNumerator = -1;

  /** Minimal digit slots in the denumerator box. -1 = from the fraction, otherwise max(actual, min) */
  @property({ type: Number })
  accessor minDigitsDenominator = -1;

  /** Styles of the base class plus bar specific styles */
  static get styles(): CSSResultArray {
    return [
      ...super.styles,
      css`
        text {
          text-anchor: middle;
          fill: var(--front-color, black);
        }

        line.fractionBar {
          stroke: var(--front-color, black);
        }
      `,
    ];
  }

  /**
   * Does the player have to fill in this part?
   *
   * @param part - The part of the fraction.
   * @returns True if the part is in `fillIn`.
   */
  private isFilledIn(part: BarPart): boolean {
    return this.fillIn === 'both' || this.fillIn === part;
  }

  /**
   * Render the numerator or denumerator, as a box with the visible digits
   * (centered) if it is filled in, or as plain text if it is given.
   *
   * @param part - Which part to render.
   * @param value - The expected value of the part.
   * @param visibleDigits - Number of digits to show, clamped to the digits in value.
   * @param centerX - Horizontal center of the box in SVG coordinates.
   * @param boxY - Top of the box in SVG coordinates.
   * @param boxWidth - Width of the box in SVG coordinates.
   * @returns The SVG template of this part.
   */
  private renderPart(
    part: BarPart,
    value: number,
    visibleDigits: number,
    centerX: number,
    boxY: number,
    boxWidth: number,
  ): SVGTemplateResult {
    const baseline =
      boxY +
      FractionWidgetBase.boxHeight -
      FractionWidgetBase.boxVerticalMargin;

    // Part given by the exercise: plain text, no box
    if (!this.isFilledIn(part)) {
      return svg`<text x="${centerX}" y="${baseline}">${value}</text>`;
    }

    const active = this.activeField === part;
    const rectClasses = {
      boxLine: true,
      activeFilled: active,
      notActiveFilled: !active,
    };
    const shown = numberWithActiveDigits(
      value,
      clamp(visibleDigits, 0, numberDigitsInNumber(value)),
    );
    // Digits are centered, so they move while typing
    return svg`
      <rect class="${classMap(rectClasses)}"
            x="${centerX - boxWidth / 2}" y="${boxY}"
            width="${boxWidth}" height="${FractionWidgetBase.boxHeight}" />
      <text x="${centerX}" y="${baseline}">${shown}</text>`;
  }

  /**
   * Render the numerator, the fraction bar and the denumerator. The width is
   * determined by the widest box, which is at least `minDigits...` digits wide.
   *
   * @returns The SVG template.
   * @throws {RangeError} If the fraction is invalid, or `activeField` is not
   * part of `fillIn`.
   */
  render(): HTMLTemplateResult {
    assertValidFraction(this.fraction);
    if (this.activeField !== 'none' && !this.isFilledIn(this.activeField)) {
      throw new RangeError(
        `activeField '${this.activeField}' is not part of fillIn '${this.fillIn}'`,
      );
    }

    const { numerator, denominator } = this.fraction;
    const margin = FractionWidgetBase.viewBoxMargin;
    const boxHeight = FractionWidgetBase.boxHeight;

    // Box widths: only parts that are filled in reserve extra slots
    const digitsToUse = (part: BarPart, value: number, min: number) =>
      this.isFilledIn(part)
        ? Math.max(numberDigitsInNumber(value), min)
        : numberDigitsInNumber(value);
    const boxWidthFor = (digits: number) =>
      digits * FractionWidgetBase.digitWidth +
      2 * FractionWidgetBase.boxHorizontalMargin;

    const numeratorBoxWidth = boxWidthFor(
      digitsToUse('numerator', numerator, this.minDigitsNumerator),
    );
    const denumeratorBoxWidth = boxWidthFor(
      digitsToUse('denumerator', denominator, this.minDigitsDenominator),
    );

    const widest = Math.max(numeratorBoxWidth, denumeratorBoxWidth);
    const barWidth = widest + 2 * FractionBarWidget.barOverhang;
    const totalWidth = barWidth + 2 * margin;
    const centerX = totalWidth / 2;

    // Vertical layout: numerator box, bar, denumerator box
    const { barGap, barThickness } = FractionBarWidget;
    const numeratorY = margin;
    const barY = numeratorY + boxHeight + barGap + barThickness / 2;
    const denumeratorY = barY + barThickness / 2 + barGap;
    const totalHeight = denumeratorY + boxHeight + margin;

    return html`<svg
      viewBox="0 0 ${totalWidth} ${totalHeight}"
      preserveAspectRatio="xMidYMid meet"
    >
      ${this.renderPart(
        'numerator',
        numerator,
        this.visibleDigitsNumerator,
        centerX,
        numeratorY,
        numeratorBoxWidth,
      )}
      <line
        class="fractionBar"
        x1=${margin}
        x2=${margin + barWidth}
        y1=${barY}
        y2=${barY}
        stroke-width=${barThickness}
      />
      ${this.renderPart(
        'denumerator',
        denominator,
        this.visibleDigitsDenominator,
        centerX,
        denumeratorY,
        denumeratorBoxWidth,
      )}
    </svg>`;
  }
}
