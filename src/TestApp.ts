/* eslint-disable no-console */
import { html, css, LitElement } from 'lit';
import type { CSSResultArray, HTMLTemplateResult } from 'lit';

import { customElement } from 'lit/decorators.js';

import './FractionBarWidget';
import './FractionNumberWidget';

import { Fraction } from './Fraction';
import { type Key } from './NumericKeyboard';
import './NumericKeyboard';
import './FractionPieWidget';

@customElement('test-app')
export class TestApp extends LitElement {
  static get styles(): CSSResultArray {
    return [
      css`
        fraction-bar-widget,
        fraction-number-widget,
        fraction-pie-widget {
          height: 200px;
          --pie-part-color: red;
        }
        numeric-keyboard {
          height: 500px;
        }
      `,
    ];
  }

  protected renderTest(): HTMLTemplateResult {
    const f: Fraction = new Fraction(1, 3);
    return html`
      <fraction-bar-widget
        .fraction=${f}
        fillIn="denumerator"
        activeField="denumerator"
        visibleDigitsNumerator="1"
        visibleDigitsDenominator="2"
        minDigitsNumerator="1"
        minDigitsDenominator="1"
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

      <fraction-pie-widget .fraction=${f}></fraction-pie-widget>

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
