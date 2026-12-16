import { LitElement, html, css } from 'lit';
import type { CSSResultGroup, HTMLTemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { getColorInfo } from '../Colors';
import {
  FractionGameRepresentation,
  type FractionRepresentationsGameExtendedVariantInfo,
  getFractionRepresentationsGameVariant,
} from './FractionRepresentationsGameVariants';
import '../FractionBarWidget';
import './../FractionNumberWidget';
import { Fraction } from '../Fraction';
import { UnexpectedValueError } from '../UnexpectedValueError';
import './../FractionPieWidget';

@customElement('fraction-representations-game-icon')
export class FractionRepresentationsGameIcon extends LitElement {
  /** Two-letter variant code controlling the icon color and text. */
  @property({ type: String })
  accessor variant = 'aa';

  /** Styles for the icon host and SVG. */
  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: grid;
        justify-items: center;
        align-items: center;
        container-type: size;
      }

      .iconContainer {
        display: grid;
        grid-template-columns: 100%;
        grid-template-rows: 100%;
        width: 90%;
        height: 90%;
        min-width: 0;
        min-height: 0;
        border-radius: 25%;
        border: 2px solid black;
        background-color: var(--fill-color);
        justify-items: center;
        align-items: center;
      }

      .iconContent {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr);
        justify-items: center;
        align-items: center;
        gap: 5%;
      }

      .arrow {
        justify-self: center;
        align-self: center;
        line-height: 0.2;
        color: var(--front-color, black);
      }

      fraction-bar-widget,
      fraction-number-widget,
      fraction-pie-widget {
        width: 90%;
        height: 100%;
      }
    `;
  }

  render(): HTMLTemplateResult {
    const variantInfo = getFractionRepresentationsGameVariant(this.variant);
    const colorInfo = getColorInfo(variantInfo.iconColor);

    return html`
      <style>
        :host {
          --fill-color: ${colorInfo.mainColorCode};
          --front-color: ${colorInfo.fontColor};
        }
      </style>
      <div class="iconContainer">
        <div class="iconContent">${this.renderIconContent(variantInfo)}</div>
      </div>
    `;
  }

  renderFraction(
    fraction: Fraction,
    representation: FractionGameRepresentation,
  ): HTMLTemplateResult {
    switch (representation) {
      case 'decimal':
        return html`
          <fraction-number-widget
            .fraction=${fraction}
            fillIn="none"
            representation="decimal"
          ></fraction-number-widget>
        `;
      case 'percentage':
        return html` <fraction-number-widget
          .fraction=${fraction}
          fillIn="none"
          representation="percentage"
        ></fraction-number-widget>`;
      case 'fraction':
        return html`<fraction-bar-widget
          .fraction=${fraction}
          fillIn="none"
        ></fraction-bar-widget>`;
      case 'pie':
        return html`<fraction-pie-widget
          .fraction=${fraction}
        ></fraction-pie-widget>`;
      default:
        throw new UnexpectedValueError(representation);
    }
  }

  /**
   * Render the colored square icon with a conversion abbreviation.
   *
   * @returns Lit template for the icon.
   */
  renderIconContent(
    variantInfo: FractionRepresentationsGameExtendedVariantInfo,
  ): HTMLTemplateResult {
    const targetFraction =
      variantInfo.source === 'pie'
        ? variantInfo.exampleFraction
        : variantInfo.exampleFraction.simplify();
    return html`
      ${this.renderFraction(variantInfo.exampleFraction, variantInfo.source)}
      <span class="arrow" aria-hidden="true">&rarr;</span>
      ${this.renderFraction(targetFraction, variantInfo.target)}
    `;
  }
}
