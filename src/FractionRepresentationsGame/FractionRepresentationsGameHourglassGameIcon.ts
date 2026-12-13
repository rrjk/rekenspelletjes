import { html, css } from 'lit';
import type { CSSResultGroup, HTMLTemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import { IconHourglassButtonV3 } from '../IconHourglassButtonV3';
import type { RenderGameIconFunction } from '../RenderGameIconFunction';
import { getFractionRepresentationsGameVariant } from './FractionRepresentationsGameVariants';
import './FractionRepresentationsGameIcon';

/**
 * Render the fraction-representations-game hourglass icon.
 *
 * @param variant - Two-letter game variant code.
 * @param classes - Classes applied by the index page.
 * @param timeCode - Selected play duration code.
 * @returns Lit template for the hourglass icon.
 */
export const renderFractionRepresentationsGameHourglassGameIcon: RenderGameIconFunction =
  (variant, classes, timeCode) => {
    return html`<fraction-representations-game-hourglass-game-icon
      class=${classMap(classes)}
      .variant=${variant}
      .timeCode=${timeCode}
    ></fraction-representations-game-hourglass-game-icon>`;
  };

@customElement('fraction-representations-game-hourglass-game-icon')
export class FractionRepresentationsGameHourglassGameIcon extends IconHourglassButtonV3 {
  /**
   * Get the game code used for statistics.
   *
   * @returns Game code AH.
   */
  override get mainCode(): string {
    return getFractionRepresentationsGameVariant(this.variant).mainCode;
  }

  /**
   * Get the description shown for the hourglass icon.
   *
   * @returns Dutch variant description.
   */
  override get description(): string {
    return getFractionRepresentationsGameVariant(this.variant).description;
  }

  /** Styles for the nested game icon. */
  static get styles(): CSSResultGroup {
    return [
      super.styles,
      css`
        fraction-representations-game-icon {
          width: 100%;
          height: 100%;
        }
      `,
    ];
  }

  /**
   * Render the actual game icon.
   *
   * @returns Lit template for the icon.
   */
  override renderGameIcon(): HTMLTemplateResult {
    return html`<fraction-representations-game-icon
      .variant=${this.variant}
    ></fraction-representations-game-icon>`;
  }
}
