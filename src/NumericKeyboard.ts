import { LitElement, html, css, unsafeCSS } from 'lit';
import type { CSSResultGroup, HTMLTemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/** A real digit, 0 to 9. */
export type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** The "10" key. Not a digit, and shown instead of the 0 when `showTen` is set. */
export type NumberKey = 10;

export type DecimalSeparator = '.' | ',';

export type Key = Digit | NumberKey | DecimalSeparator;

declare global {
  interface HTMLElementTagNameMap {
    'numeric-keyboard': NumericKeyboard;
  }
}

/**
 * A keyboard of balls with the digits 0-9, optionally with a decimal separator
 * (or a "10" key instead of the 0).
 *
 * The keyboard always fits its bounding box (keeping an aspect ratio of 3:4),
 * using container queries. The host has no intrinsic size: give it a width
 * and/or a height. The default aspect ratio of the host is 3/4, so giving only
 * a width or only a height is enough.
 *
 * Fires `key-entered` (CustomEvent<Key>). A decimal separator is always
 * reported as the configured `decimalSeparator`, whichever of `.` or `,` was
 * typed on the physical keyboard.
 *
 * Physical key presses are ignored when they are meant for something else:
 * when focus is in an input, textarea, select or contenteditable element, when
 * a modifier (Ctrl, Meta, Alt) is held, or when the event was already handled
 * (`defaultPrevented`).
 */
@customElement('numeric-keyboard')
export class NumericKeyboard extends LitElement {
  /**
   * The keys that cannot be used.
   *
   * Assign a new array to change it: mutating the array in place
   * (e.g. `disabledKeys.push(3)`) does not trigger a re-render.
   */
  @property({ attribute: false })
  accessor disabledKeys: Key[] = [];

  /** Disables the whole keyboard. */
  @property({ type: Boolean })
  accessor disabled = false;

  /** Show a 10 key instead of the 0. Mutually exclusive with showDecimalSeparator. */
  @property({ type: Boolean })
  accessor showTen = false;

  /** Show a decimal separator key next to the 0. Mutually exclusive with showTen. */
  @property({ type: Boolean })
  accessor showDecimalSeparator = false;

  /** The decimal separator to show and to emit. */
  @property({ type: String })
  accessor decimalSeparator: DecimalSeparator = ',';

  static get styles(): CSSResultGroup {
    return css`
      :host {
        display: grid;
        place-items: center;
        container-type: size;
        aspect-ratio: 3 / 4;
        padding: 0;
      }

      @container (aspect-ratio > 3/4) {
        .KeyboardBox {
          height: 100cqh;
        }
      }

      @container (aspect-ratio <= 3/4) {
        .KeyboardBox {
          width: 100cqw;
        }
      }

      /* 18 columns x 4 rows: every ball spans 6 columns, so it is square in a 3:4 box.
         The fine columns allow three equal gaps in the bottom row (2 columns each). */
      .KeyboardBox {
        display: grid;
        grid-template-columns: repeat(18, 1fr);
        grid-template-rows: repeat(4, 1fr);
        aspect-ratio: 3 / 4;
        box-sizing: border-box;
      }

      .KeyboardDisabled {
        --digit-color: lightgrey;
        background-image: url(${unsafeCSS(
          new URL('../images/greyCircle.svg', import.meta.url),
        )});
      }

      .KeyboardEnabled {
        --digit-color: black;
        background-image: url(${unsafeCSS(
          new URL('../images/ball-blue.svg', import.meta.url),
        )});
      }

      .Key {
        background-size: contain;
        background-color: transparent;
        background-repeat: no-repeat;
        background-position: center center;
        border: none;
        border-radius: 50%;
        width: 100%;
        height: 100%;
        padding: 0;
        font-size: 0;
        cursor: pointer;
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      /* No focus ring for mouse/touch, but keep one for keyboard users. */
      .Key:focus:not(:focus-visible) {
        outline: none;
      }

      .Key:focus-visible {
        outline: 3px solid var(--numeric-keyboard-focus-color, #1a73e8);
        outline-offset: -3px;
      }

      .Key svg {
        display: block;
        width: 100%;
        height: 100%;
      }

      svg text {
        font-size: 70px;
      }
    `;
  }

  /** True if the key press happened in an element where the user is typing text. */
  private isTypingTarget(evt: KeyboardEvent): boolean {
    // composedPath()[0] sees through shadow DOM retargeting.
    const target = evt.composedPath()[0];
    if (!(target instanceof HTMLElement)) return false;
    return (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      target.isContentEditable
    );
  }

  private handleKeyDown = (evt: KeyboardEvent) => {
    if (evt.defaultPrevented) return;
    if (evt.ctrlKey || evt.metaKey || evt.altKey) return;
    if (this.isTypingTarget(evt)) return;

    const keyName = evt.key;
    if (keyName.length === 1 && keyName >= '0' && keyName <= '9') {
      const digit = Number(keyName) as Digit;
      // With showTen there is no 0 key; the physical 0 then types the 10.
      this.handleKey(this.showTen && digit === 0 ? 10 : digit);
    } else if (keyName === '.' || keyName === ',') {
      if (this.showDecimalSeparator) this.handleKey(this.decimalSeparator);
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  private isKeyDisabled(key: Key): boolean {
    return this.disabled || this.disabledKeys.includes(key);
  }

  private handleKey(key: Key) {
    if (this.isKeyDisabled(key)) return;
    this.dispatchEvent(new CustomEvent<Key>('key-entered', { detail: key }));
  }

  // We use SVG to render the labels to ensure they scale nicely along with the balls.
  private renderLabelAsSvg(label: string) {
    return html`
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <text
          x="50"
          y="50"
          dominant-baseline="middle"
          text-anchor="middle"
          style="fill: var(--digit-color)"
        >
          ${label}
        </text>
      </svg>
    `;
  }

  /**
   * @param key The key to render
   * @param row 1-based grid row
   * @param column 1-based start column in the 18 column grid (the ball spans 6 columns)
   */
  private renderKey(key: Key, row: number, column: number): HTMLTemplateResult {
    const keyboardClass = this.disabled
      ? 'KeyboardDisabled'
      : 'KeyboardEnabled';
    const keyDisabled = this.isKeyDisabled(key);
    // A fully disabled keyboard shows empty balls; only individually disabled keys get a cross.
    let label = String(key);
    if (this.disabled) label = '';
    else if (keyDisabled) label = '✗';
    return html`
      <button
        type="button"
        class="Key ${keyboardClass}"
        id="Key${key === '.' ? 'Dot' : key === ',' ? 'Comma' : key}"
        aria-label=${key === '.' || key === ','
          ? 'decimal separator'
          : String(key)}
        aria-disabled=${keyDisabled ? 'true' : 'false'}
        tabindex=${this.disabled ? -1 : 0}
        style="grid-row: ${row}; grid-column: ${column} / span 6;"
        @click=${() => this.handleKey(key)}
      >
        ${this.renderLabelAsSvg(label)}
      </button>
    `;
  }

  render(): HTMLTemplateResult {
    if (this.showTen && this.showDecimalSeparator)
      throw new Error(
        'showTen and showDecimalSeparator cannot be used at the same time',
      );

    const keys: HTMLTemplateResult[] = [];

    // Digits 1-9 in a 3x3 arrangement, starting at columns 1, 7 and 13.
    for (let digit = 1; digit <= 9; digit++) {
      const row = Math.floor((digit - 1) / 3) + 1;
      const column = ((digit - 1) % 3) * 6 + 1;
      keys.push(this.renderKey(digit as Digit, row, column));
    }

    // Bottom row.
    if (this.showDecimalSeparator) {
      // Two balls with equal gaps (2 columns) left of the 0, between the 0 and
      // the separator, and right of the separator.
      keys.push(this.renderKey(0, 4, 3));
      keys.push(this.renderKey(this.decimalSeparator, 4, 11));
    } else {
      // One ball, centred in the middle column.
      keys.push(this.renderKey(this.showTen ? 10 : 0, 4, 7));
    }

    return html`<div class="KeyboardBox">${keys}</div>`;
  }
}
