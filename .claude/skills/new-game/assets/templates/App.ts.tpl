import { html, css } from 'lit';
import type { CSSResultArray, HTMLTemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import '../DigitKeyboard';
import type { Digit } from '../DigitKeyboard';
import { GameLogger } from '../GameLogger';
import '../SimpleSumWidget';
import { TimeLimitedGame2 } from '../TimeLimitedGame2';
import {
  create__Name__Question,
  type __Name__Question,
} from './__Name__Question';
import {
  get__Name__Variant,
  type __Name__ExtendedVariantInfo,
} from './__Name__Variants';

const allEnabledDigits: boolean[] = Array<boolean>(10).fill(false);

@customElement('__kebab__-app')
export class __Name__App extends TimeLimitedGame2 {
  @state()
  private accessor question: __Name__Question | undefined = undefined;
  @state()
  private accessor activeDigit = 0;
  @state()
  private accessor disabledDigits = allEnabledDigits;
  @state()
  private accessor playing = false;

  private variantInfo: __Name__ExtendedVariantInfo;
  private gameLogger: GameLogger;

  constructor() {
    super();
    // The play time (?time=) is handled by TimeLimitedGame2
    const variant = new URLSearchParams(window.location.search).get('variant');
    this.variantInfo = get__Name__Variant(variant ?? 'aa');
    this.gameLogger = new GameLogger(
      this.variantInfo.mainCode,
      this.variantInfo.variant,
    );
  }

  get welcomeMessage(): HTMLTemplateResult {
    return html`<p>${this.variantInfo.description}</p>`;
  }

  get welcomeDialogTitle(): string {
    return __TITLE__;
  }

  startNewGame(): void {
    super.startNewGame();
    this.playing = true;
    this.newRound();
  }

  executeGameOverActions(): void {
    this.playing = false;
    this.gameLogger.logGameOver();
  }

  private newRound(): void {
    this.question = create__Name__Question(
      this.variantInfo,
      this.question?.answer,
    );
    this.activeDigit = 0;
    this.disabledDigits = allEnabledDigits;
  }

  private handleDigit(digit: Digit): void {
    if (this.question === undefined) return;
    const digits = [...String(this.question.answer)].map(Number);

    if (digits[this.activeDigit] !== digit) {
      this.disabledDigits = this.disabledDigits.map(
        (disabled, index) => disabled || index === digit,
      );
      this.numberNok += 1;
      return;
    }

    this.activeDigit += 1;
    this.disabledDigits = allEnabledDigits;
    if (this.activeDigit === digits.length) {
      this.numberOk += 1;
      this.newRound();
    }
  }

  static get styles(): CSSResultArray {
    return [
      ...super.styles,
      css`
        .questionGrid {
          display: grid;
          grid-template: 30% 70% / 100%;
          width: 100%;
          height: 100%;
          justify-items: center;
          align-items: center;
        }

        simple-sum-widget {
          width: 100%;
          height: 100%;
          min-height: 0;
        }

        digit-keyboard {
          width: 90%;
          height: 90%;
          min-height: 0;
        }
      `,
    ];
  }

  // TODO(game): replace the widget if the question is not a sum
  renderGameContent(): HTMLTemplateResult {
    return html`
      <div class="questionGrid">
        <simple-sum-widget
          .operand1=${this.question?.operand1 ?? 0}
          .operand2=${this.question?.operand2 ?? 0}
          .operator=${this.question?.operator ?? 'plus'}
          .visibleDigits=${this.activeDigit}
          .minDigitsAnswer=${String(this.variantInfo.maxAnswer).length}
          ?sumVisible=${this.playing}
        ></simple-sum-widget>
        <digit-keyboard
          .disabledDigits=${this.disabledDigits}
          ?disabled=${!this.playing}
          @digit-entered=${(evt: CustomEvent<Digit>) =>
            this.handleDigit(evt.detail)}
        ></digit-keyboard>
      </div>
    `;
  }
}
