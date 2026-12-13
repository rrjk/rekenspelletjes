/* eslint-disable no-console */
import { html, css, LitElement } from 'lit';
import type { CSSResultArray, HTMLTemplateResult } from 'lit';

import { customElement } from 'lit/decorators.js';

import './FractionBarWidget';
import './FractionNumberWidget';

import { Fraction } from './Fraction';
import { type Key } from './NumericKeyboard';
import './NumericKeyboard';

@customElement('test-app')
export class TestApp extends LitElement {
  static get styles(): CSSResultArray {
    return [
      css`
        fraction-bar-widget,
        fraction-number-widget {
          height: 200px;
        }
        numeric-keyboard {
          height: 500px;
        }
      `,
    ];
  }

  protected renderTest(): HTMLTemplateResult {
    const f: Fraction = new Fraction(1, 3);
    // lit-plugin falsely flags .fraction to be of the incorrect type, cli works Ok.
    return html`
      <fraction-bar-widget
        .fraction=${f}
        fillIn="denumerator"
        activeField="denumerator"
        visibleDigitsNumerator="1"
        visibleDigitsDenumerator="2"
        minDigitsNumerator="1"
        minDigitsDenumerator="1"
      >
      </fraction-bar-widget>

      <fraction-number-widget
        .fraction=${f}
        fillIn="answer"
        representation="percentage"
        decimalSeparator=","
        ?active=${true}
        visibleDigits="3"
        ?separatorVisible=${true}
        maxDecimalDigits="2"
        integerSlots="2"
        decimalSlots="2"
      ></fraction-number-widget>

      <numeric-keyboard
        showDecimalSeparator
        .disabledKeys=${[2, 5] as const}
        @key-entered=${(event: CustomEvent<Key>) => console.log(event.detail)}
      ></numeric-keyboard>
    `;
  }

  protected render(): HTMLTemplateResult {
    return this.renderTest();
  }
}
