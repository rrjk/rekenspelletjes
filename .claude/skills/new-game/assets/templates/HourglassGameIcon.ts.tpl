import { html, css } from 'lit';
import type { CSSResultGroup, HTMLTemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';

import { IconHourglassButtonV3 } from '../IconHourglassButtonV3';
import type { RenderGameIconFunction } from '../RenderGameIconFunction';
import { get__Name__Variant } from './__Name__Variants';
import './__Name__Icon';

/**
 * Render the __kebab__ hourglass game icon.
 *
 * @param variant - Two-letter game variant code.
 * @param classes - Classes applied by the index page.
 * @param timeCode - Selected play duration code.
 * @returns Lit template for the hourglass icon.
 */
export const render__Name__HourglassGameIcon: RenderGameIconFunction = (
  variant,
  classes,
  timeCode,
) => {
  return html`<__kebab__-hourglass-game-icon
    class=${classMap(classes)}
    .variant=${variant}
    .timeCode=${timeCode}
  ></__kebab__-hourglass-game-icon>`;
};

@customElement('__kebab__-hourglass-game-icon')
export class __Name__HourglassGameIcon extends IconHourglassButtonV3 {
  /**
   * Get the game code used for statistics.
   *
   * @returns Game registry code.
   */
  override get mainCode(): string {
    return get__Name__Variant(this.variant).mainCode;
  }

  /**
   * Get the description shown for the hourglass icon.
   *
   * @returns Dutch variant description.
   */
  override get description(): string {
    return get__Name__Variant(this.variant).description;
  }

  /** Styles for the nested game icon. */
  static get styles(): CSSResultGroup {
    return [
      super.styles,
      css`
        __kebab__-icon {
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
    return html`<__kebab__-icon .variant=${this.variant}></__kebab__-icon>`;
  }
}
