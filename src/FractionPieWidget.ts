import { css, html, svg, unsafeCSS } from 'lit';
import type {
  CSSResultArray,
  HTMLTemplateResult,
  SVGTemplateResult,
} from 'lit';
import { customElement } from 'lit/decorators.js';

import { FractionWidgetBase } from './FractionWidgetBase';
import { getColorInfo } from './Colors';

/**
 * Shows a fraction as pie chart, no entry possible
 */
@customElement('fraction-pie-widget')
export class FractionPieWidget extends FractionWidgetBase {
  /** Styles of the base class plus bar specific styles */
  static get styles(): CSSResultArray {
    const backupPiePartColor = unsafeCSS(getColorInfo('yellow').mainColorCode);
    return [
      ...super.styles,
      css`
        svg {
          stroke: black;
          fill: var(--pie-part-color, ${backupPiePartColor});
        }
      `,
    ];
  }

  render(): HTMLTemplateResult {
    const arc =
      (this.fraction.numerator / this.fraction.denominator) * 2 * Math.PI;
    const largeArcFilled = arc > Math.PI ? 1 : 0;
    const largeArcNonFilled = arc > Math.PI ? 0 : 1;

    const dividerLines: SVGTemplateResult[] = [];
    for (let i = 1; i < this.fraction.numerator; i++) {
      dividerLines.push(this.renderPieDivider(i));
    }
    for (
      let i = this.fraction.numerator + 1;
      i < this.fraction.denominator;
      i++
    ) {
      dividerLines.push(this.renderPieDivider(i));
    }

    return html`
      <svg viewbox="-1100 -1100 2200 2200">
        <path
          d="M 0 0 L 0 -1000 A 1000 1000 0 ${largeArcFilled} 1 
             ${this.arcToXPosition(arc)} ${this.arcToYPosition(arc)} L 0 0"
          stroke-width="50"
        />
        <path
          d="M 0 0 L 0 -1000 A 1000 1000 0 ${largeArcNonFilled} 0 
             ${this.arcToXPosition(arc)} ${this.arcToYPosition(arc)} L 0 0"
          stroke-width="50"
          fill="white"
        />
        ${dividerLines}
      </svg>
    `;
  }

  renderPieDivider(numerator: number): SVGTemplateResult {
    const arc = (numerator / this.fraction.denominator) * 2 * Math.PI;
    return svg`<path d="M 0 0 L ${this.arcToXPosition(arc)} ${this.arcToYPosition(arc)}" stroke-dasharray="50,50" stroke-width="50"/>`;
  }

  arcToXPosition(arc: number) {
    return Math.sin(arc) * 1000;
  }

  arcToYPosition(arc: number) {
    return -Math.cos(arc) * 1000;
  }
}
