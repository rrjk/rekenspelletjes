import { LitElement, html, css } from 'lit';
import type { CSSResultGroup, HTMLTemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import { getColorInfo } from '../Colors';
import { get__Name__Variant } from './__Name__Variants';

@customElement('__kebab__-icon')
export class __Name__Icon extends LitElement {
  /** Two-letter variant code controlling the icon appearance. */
  @property({ type: String })
  accessor variant = 'aa';

  /** Styles for the icon host and SVG. */
  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: grid;
        grid-template: 100% / 100%;
        min-width: 0;
        min-height: 0;
      }

      svg {
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
      }
    `;
  }

  // TODO(game): draw the real icon
  /**
   * Render the variant icon.
   *
   * @returns Lit template for the icon.
   */
  render(): HTMLTemplateResult {
    const variantInfo = get__Name__Variant(this.variant);

    return html`<svg viewBox="0 0 100 80">
      <rect
        x="2"
        y="2"
        width="96"
        height="76"
        rx="18"
        fill=${getColorInfo(variantInfo.iconColor).mainColorCode}
        stroke="black"
        stroke-width="2"
      />
      <text
        x="50"
        y="42"
        font-size="24"
        text-anchor="middle"
        dominant-baseline="middle"
        fill=${getColorInfo(variantInfo.iconColor).fontColor}
      >
        ${variantInfo.iconText}
      </text>
    </svg>`;
  }
}
