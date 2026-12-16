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

/** Digit state reused while no digit is disabled. */
const allEnabledDigits: boolean[] = Array<boolean>(10).fill(false);

/** Timed question-and-answer game app. */
@customElement('__kebab__-app')
export class __Name__App extends TimeLimitedGame2 {
  /** Current question shown in the game. */
  @state()
  private accessor question: __Name__Question | undefined = undefined;
  /** Index of the next digit in the integer answer. */
  @state()
  private accessor activeDigit = 0;
  /** Digits that are temporarily disabled after an incorrect key. */
  @state()
  private accessor disabledDigits = allEnabledDigits;
  /** Whether a timed game round is active. */
  @state()
  private accessor playing = false;

  /** Resolved configuration for the active variant. */
  private variantInfo: __Name__ExtendedVariantInfo;
  /** Logger used to record game statistics. */
  private gameLogger: GameLogger;

  /** Create the app and resolve its URL variant. */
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

  /** Welcome dialog text describing the active variant. */
  get welcomeMessage(): HTMLTemplateResult {
    return html`<p>${this.variantInfo.description}</p>`;
  }

  /** Title shown in the welcome dialog. */
  get welcomeDialogTitle(): string {
    return __TITLE__;
  }

  /** Start a new timed game and create the first round. */
  startNewGame(): void {
    super.startNewGame();
    this.playing = true;
    this.newRound();
  }

  /** Stop play and record the completed game. */
  executeGameOverActions(): void {
    this.playing = false;
    this.gameLogger.logGameOver();
  }

  /**
   * Create a new question and reset the current answer progress.
   *
   * @returns Nothing.
   */
  private newRound(): void {
    this.question = create__Name__Question(
      this.variantInfo,
      this.question,
    );
    this.activeDigit = 0;
    this.disabledDigits = allEnabledDigits;
  }

  /**
   * Process a typed digit against the expected integer answer.
   *
   * @param digit - Digit selected in the keyboard.
   * @returns Nothing.
   */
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

  /** Styles for the game layout and keyboard. */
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
  /**
   * Render the complete question and answer keyboard.
   *
   * @returns Lit template for the game content.
   */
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
