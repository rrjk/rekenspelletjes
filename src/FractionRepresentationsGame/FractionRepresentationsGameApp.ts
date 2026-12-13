import { html, css } from 'lit';
import type { CSSResultArray, HTMLTemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import { Fraction } from '../Fraction';
import '../FractionBarWidget';
import '../FractionNumberWidget';
import '../FractionPieWidget';
import {
  advance as advanceNumber,
  expectedNumberAnswer,
  isComplete,
} from '../FractionAnswer';
import { numberDigitsInNumber, splitInDigits } from '../NumberHelperFunctions';
import type {
  DecimalSeparator,
  NumberAnswer,
  NumberProgress,
  NumberRepresentation,
} from '../FractionAnswer';
import type { Key } from '../NumericKeyboard';
import '../NumericKeyboard';
import { GameLogger } from '../GameLogger';
import { TimeLimitedGame2 } from '../TimeLimitedGame2';
import {
  createFractionRepresentationsGameQuestion,
  type FractionRepresentationsGameQuestion,
} from './FractionRepresentationsGameQuestion';
import {
  getFractionRepresentationsGameVariant,
  type FractionGameRepresentation,
  type FractionRepresentationsGameExtendedVariantInfo,
} from './FractionRepresentationsGameVariants';
import { UnexpectedValueError } from '../UnexpectedValueError';

/** Decimal separator used for number answers. */
const decimalSeparator: DecimalSeparator = ',';

/**
 * Get the maximum number of decimal places for a number representation.
 *
 * @param representation - The decimal or percentage representation.
 * @returns Three places for decimals and two places for percentages.
 */
function maxDecimalDigits(representation: NumberRepresentation): number {
  return representation === 'decimal' ? 3 : 1;
}

/** Timed game for converting fractions, decimals and percentages. */
@customElement('fraction-representations-game-app')
export class FractionRepresentationsGameApp extends TimeLimitedGame2 {
  /** Current question shown in the game. */
  @state()
  private accessor question: FractionRepresentationsGameQuestion | undefined =
    undefined;
  /** Progress while typing a decimal or percentage answer. */
  @state()
  private accessor numberProgress: NumberProgress = {
    visibleDigits: 0,
    separatorVisible: false,
  };
  /** Rounded expected decimal or percentage answer for the current round. */
  private numberAnswer: NumberAnswer | undefined;
  /** Number of numerator digits revealed in a fraction answer. */
  @state()
  private accessor visibleDigitsNumerator = 0;
  /** Number of denominator digits revealed in a fraction answer. */
  @state()
  private accessor visibleDigitsDenominator = 0;

  /** Digits of the simplified numerator, from left to right. */
  private numeratorDigitArray: number[] = [];
  /** Digits of the simplified denominator, from left to right. */
  private denominatorDigitArray: number[] = [];

  /** Numeric keyboard keys that are temporarily disabled. */
  @state()
  private accessor disabledKeys: Key[] = [];
  /** Whether a timed game round is active. */
  @state()
  private accessor playing = false;

  /** Resolved configuration for the active variant. */
  private variantInfo: FractionRepresentationsGameExtendedVariantInfo;
  /** Logger used to record game statistics. */
  private gameLogger: GameLogger;

  /** Create the app and resolve its URL variant. */
  constructor() {
    super();
    const variant = new URLSearchParams(window.location.search).get('variant');
    this.variantInfo = getFractionRepresentationsGameVariant(variant ?? 'aa');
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
    return 'Breuken omzetten';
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
   * Create a new question and reset all answer progress.
   *
   * @returns Nothing.
   */
  private newRound(): void {
    this.question = createFractionRepresentationsGameQuestion(
      this.variantInfo,
      this.question,
    );

    /** Simplified fraction whose numerator and denominator are entered. */
    const simplifiedFraction = this.question.fraction.simplify();
    this.numeratorDigitArray = splitInDigits(simplifiedFraction.numerator);
    this.denominatorDigitArray = splitInDigits(simplifiedFraction.denominator);

    this.numberProgress = { visibleDigits: 0, separatorVisible: false };
    const target = this.variantInfo.target;
    /** Expected answer cached for the current number or fraction round. */
    this.numberAnswer =
      target === 'decimal' || target === 'percentage'
        ? expectedNumberAnswer(
            this.question.fraction,
            target,
            maxDecimalDigits(target),
          )
        : undefined;
    this.visibleDigitsNumerator = 0;
    this.visibleDigitsDenominator = 0;
    this.disabledKeys = [];
  }

  /**
   * Route a typed numeric keyboard key to the active answer type.
   *
   * @param key - Key selected in the numeric keyboard.
   * @returns Nothing.
   */
  private handleKey(key: Key): void {
    if (!this.playing || this.question === undefined) return;
    if (this.variantInfo.target === 'fraction') this.handleFractionKey(key);
    else this.handleNumberKey(key);
  }

  /**
   * Record an incorrect key and temporarily disable it.
   *
   * @param key - Incorrect key selected by the pupil.
   * @returns Nothing.
   */
  private handleIncorrectKey(key: Key): void {
    this.numberNok += 1;
    this.disabledKeys = [...this.disabledKeys, key];
  }

  /**
   * Process a key when the requested answer is a fraction.
   *
   * @param key - Key selected in the numeric keyboard.
   * @returns Nothing.
   */
  private handleFractionKey(key: Key): void {
    if (this.question === undefined) return;
    // The following should never be executed, given the numeric keyboard used.
    if (typeof key !== 'number' || key === 10) {
      this.handleIncorrectKey(key);
      return;
    }
    if (this.visibleDigitsNumerator < this.numeratorDigitArray.length) {
      if (key === this.numeratorDigitArray[this.visibleDigitsNumerator]) {
        this.visibleDigitsNumerator += 1;
        this.disabledKeys = [];
      } else {
        this.handleIncorrectKey(key);
      }
    } else {
      if (key === this.denominatorDigitArray[this.visibleDigitsDenominator]) {
        this.visibleDigitsDenominator += 1;
        this.disabledKeys = [];
      } else {
        this.handleIncorrectKey(key);
      }
    }
    if (
      this.visibleDigitsNumerator === this.numeratorDigitArray.length &&
      this.visibleDigitsDenominator === this.denominatorDigitArray.length
    ) {
      this.numberOk += 1;
      this.newRound();
    }
  }

  /**
   * Process a key when the requested answer is decimal or percentage.
   *
   * @param key - Key selected in the numeric keyboard.
   * @returns Nothing.
   */
  private handleNumberKey(key: Key): void {
    if (this.question === undefined || this.numberAnswer === undefined) return;
    /** Answer and progress captured for this key event. */
    const answer = this.numberAnswer;
    const nextProgress = advanceNumber(
      answer,
      this.numberProgress,
      String(key),
      decimalSeparator,
    );
    if (nextProgress === null) {
      this.handleIncorrectKey(key);
      return;
    }

    this.disabledKeys = [];
    this.numberProgress = nextProgress;
    if (isComplete(answer, nextProgress)) {
      this.numberOk += 1;
      this.newRound();
    }
  }

  /**
   * Get the Dutch label for a representation.
   *
   * @param representation - Representation to name.
   * @returns Dutch label for the representation.
   */
  private sourceLabel(representation: FractionGameRepresentation): string {
    switch (representation) {
      case 'fraction':
        return 'Breuk';
      case 'decimal':
        return 'Decimaal getal';
      case 'percentage':
        return 'Percentage';
      case 'pie':
        return 'Cirkel';
      default:
        throw new UnexpectedValueError(representation);
    }
  }

  /**
   * Get the instruction for entering the target representation.
   *
   * @param representation - Target representation.
   * @returns Dutch answer instruction.
   */
  private targetInstruction(
    representation: FractionGameRepresentation,
  ): string {
    if (representation === 'fraction')
      return 'Vul eerst de teller in en daarna de noemer.';
    if (representation === 'decimal')
      return 'Schrijf als decimaal getal met een komma.';
    return 'Schrijf als percentage.';
  }

  /**
   * Render a source or target fraction, decimal or percentage widget.
   *
   * @param representation - Representation to render.
   * @param fraction - Fraction underlying the exercise.
   * @param isTarget - Whether this side contains the answer field.
   * @returns Lit template for the representation.
   */
  private renderRepresentation(
    representation: FractionGameRepresentation,
    fraction: Fraction,
    isTarget: boolean,
  ): HTMLTemplateResult {
    switch (representation) {
      case 'fraction':
        return this.renderBarRepresentation(isTarget, fraction);
      case 'pie':
        return this.renderPieRepresentation(fraction);
      case 'decimal':
      case 'percentage':
        return this.renderNumberRepresentation(
          representation,
          fraction,
          isTarget,
        );
      default:
        throw new UnexpectedValueError(representation);
    }
  }

  /**
   * Render a pie fraction widget.
   *
   * @param fraction - Fraction underlying the exercise.
   * @returns Lit template for the representation.
   */
  private renderPieRepresentation(fraction: Fraction): HTMLTemplateResult {
    return html`<fraction-pie-widget
      .fraction=${fraction}
    ></fraction-pie-widget>`;
  }

  /**
   * Render a, source or target, decimal or percentage widget.
   *
   * @param representation - Representation to render.
   * @param fraction - Fraction underlying the exercise.
   * @param isTarget - Whether this side contains the answer field.
   * @returns Lit template for the representation.
   */
  private renderNumberRepresentation(
    representation: 'decimal' | 'percentage',
    fraction: Fraction,
    isTarget: boolean,
  ) {
    const numberRepresentation = representation;
    return html`<fraction-number-widget
      .fraction=${fraction}
      representation=${numberRepresentation}
      decimalSeparator=${decimalSeparator}
      maxDecimalDigits=${maxDecimalDigits(numberRepresentation)}
      decimalSlots=${maxDecimalDigits(numberRepresentation)}
      fillIn=${isTarget ? 'answer' : 'none'}
      ?active=${isTarget && this.playing}
      .visibleDigits=${isTarget ? this.numberProgress.visibleDigits : 0}
      ?separatorVisible=${isTarget && this.numberProgress.separatorVisible}
    ></fraction-number-widget>`;
  }

  /**
   * Render a, source or target, fraction widget.
   *
   * @param fraction - Fraction underlying the exercise.
   * @param isTarget - Whether this side contains the answer field.
   * @returns Lit template for the representation.
   */
  private renderBarRepresentation(isTarget: boolean, fraction: Fraction) {
    const displayedFraction = isTarget ? fraction.simplify() : fraction;
    const isAnswer = isTarget;
    const highesetDenominator = Math.max(...this.variantInfo.denominators);
    const minDigitsDenominator = numberDigitsInNumber(highesetDenominator);
    const minDigitsNumerator = numberDigitsInNumber(highesetDenominator - 1);
    const activeField =
      isAnswer && this.playing
        ? this.visibleDigitsNumerator < this.numeratorDigitArray.length
          ? 'numerator'
          : 'denumerator'
        : 'none';
    /* When !isAnswer, activeField, and the visible digits attributes are
       ignored, we set them to 'none' or 0. */
    return html`<fraction-bar-widget
      .fraction=${displayedFraction}
      fillIn=${isAnswer ? 'both' : 'none'}
      activeField=${activeField}
      .visibleDigitsNumerator=${isAnswer ? this.visibleDigitsNumerator : 0}
      .visibleDigitsDenominator=${isAnswer ? this.visibleDigitsDenominator : 0}
      minDigitsDenominator=${minDigitsDenominator}
      minDigitsNumerator=${minDigitsNumerator}
    ></fraction-bar-widget>`;
  }

  /** Styles for the game layout and widgets. */
  static get styles(): CSSResultArray {
    return [
      ...super.styles,
      css`
        .questionGrid {
          display: grid;
          grid-template-rows: minmax(0, 4fr) minmax(0, 6fr);
          width: 100%;
          height: 100%;
          justify-items: center;
          align-items: center;
        }

        .questionArea {
          display: grid;
          grid-template-rows: auto minmax(0, 1fr);
          width: 100%;
          height: 100%;
          min-height: 0;
          justify-items: center;
        }

        .targetInstruction {
          margin: 0.25em 0;
          text-align: center;
          font-size: clamp(1rem, 3vw, 1.5rem);
        }

        .representations {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
          align-items: center;
          justify-items: center;
          width: 100%;
          min-height: 0;
        }

        .representation {
          display: grid;
          grid-template-rows: auto minmax(0, 1fr);
          justify-items: center;
          align-items: center;
          width: 100%;
          height: 100%;
          min-width: 0;
          min-height: 0;
          font-size: clamp(0.9rem, 2.5vw, 1.2rem);
        }

        fraction-bar-widget,
        fraction-number-widget,
        fraction-pie-widget {
          width: 90%;
          height: 90%;
          min-width: 0;
          min-height: 0;
        }

        .arrow {
          padding: 0 0.2em;
          font-size: clamp(1.5rem, 5vw, 2.5rem);
        }

        numeric-keyboard {
          width: auto;
          height: 95%;
          max-width: 100%;
          min-height: 0;
          aspect-ratio: 3 / 4;
          justify-self: center;
        }
      `,
    ];
  }

  /**
   * Render the complete game content.
   *
   * @returns Lit template for the question and numeric keyboard.
   */
  renderGameContent(): HTMLTemplateResult {
    const fraction = this.question?.fraction ?? new Fraction(1, 2);
    const source = this.variantInfo.source;
    const target = this.variantInfo.target;

    return html`
      <div class="questionGrid">
        <div class="questionArea">
          <p class="targetInstruction">${this.targetInstruction(target)}</p>
          <div class="representations">
            <div class="representation">
              <span>${this.sourceLabel(source)}</span>
              ${this.renderRepresentation(source, fraction, false)}
            </div>
            <span class="arrow" aria-hidden="true">&rarr;</span>
            <div class="representation">
              <span>${this.sourceLabel(target)}</span>
              ${this.renderRepresentation(target, fraction, true)}
            </div>
          </div>
        </div>
        <numeric-keyboard
          ?showDecimalSeparator=${target !== 'fraction'}
          decimalSeparator=${decimalSeparator}
          .disabledKeys=${this.disabledKeys}
          ?disabled=${!this.playing}
          @key-entered=${(event: CustomEvent<Key>) =>
            this.handleKey(event.detail)}
        ></numeric-keyboard>
      </div>
    `;
  }
}
