import { css } from 'lit';
import type { CSSResultArray } from 'lit';
import { customElement } from 'lit/decorators.js';

import {
  VariantIndexAppBase,
  type VariantSections,
} from '../IndexAppV2/VariantIndexAppBase';
import type { TimeCode } from '../TimeCodes';
import { renderFractionRepresentationsGameHourglassGameIcon } from './FractionRepresentationsGameHourglassGameIcon';

/** Page names supported by this index app. */
type IndexPage = 'defaultPage';

/** Variant sections displayed on the index page. */
const sections: VariantSections<IndexPage> = {
  defaultPage: [
    {
      title: 'Halven, derden, kwarten, vijfden en tienden',
      rows: ['aa', 'ab', 'ac', 'ad', 'ae', 'af', 'ag', 'ah', 'ai'],
    },
    {
      title:
        'Halven, derden, kwarten, vijfden, achtsten, tienden, twintigsten en honderdsten',
      rows: ['bd', 'be', 'bf', 'bg', 'bh', 'bi'],
    },
  ],
};

/** Play durations offered on the variant index page. */
const durations: TimeCode[] = ['a', 'b'];

/** Variant and duration selection page for the fraction conversion game. */
@customElement('fraction-representations-game-index-app-v2')
export class FractionRepresentationsGameIndexAppV2 extends VariantIndexAppBase<IndexPage> {
  /** Selected index page name. */
  protected get selectedPage(): IndexPage {
    return 'defaultPage';
  }

  /** Get the variant sections for the selected page. */
  protected get sectionsByPage(): VariantSections<IndexPage> {
    return sections;
  }

  /** Get the available play duration codes. */
  protected override get timeCodes(): TimeCode[] {
    return durations;
  }

  /** Get the function used to render variant icons. */
  protected get iconRenderer() {
    return renderFractionRepresentationsGameHourglassGameIcon;
  }

  /** Styles for the hourglass icon layout. */
  static get styles(): CSSResultArray {
    return [
      super.styles,
      css`
        fraction-representations-game-hourglass-game-icon {
          min-width: 0;
        }
      `,
    ];
  }
}
