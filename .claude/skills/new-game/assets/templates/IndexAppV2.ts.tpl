import { css } from 'lit';
import type { CSSResultArray } from 'lit';
import { customElement } from 'lit/decorators.js';

import {
  VariantIndexAppBase,
  type VariantSections,
} from '../IndexAppV2/VariantIndexAppBase';
import type { TimeCode } from '../TimeCodes';
import { render__Name__HourglassGameIcon } from './__Name__HourglassGameIcon';

/** Page names supported by this index app. */
type IndexPage = 'defaultPage';

/** Variant sections displayed on the index page. */
const sections: VariantSections<IndexPage> = {
  defaultPage: __SECTIONS__,
};

/** Play durations offered on the variant index page. */
const durations: TimeCode[] = __TIME_CODES__;

/** Variant and duration selection page for the game. */
@customElement('__kebab__-index-app-v2')
export class __Name__IndexAppV2 extends VariantIndexAppBase<IndexPage> {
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
    return render__Name__HourglassGameIcon;
  }

  /** Styles for the hourglass icon layout. */
  static get styles(): CSSResultArray {
    return [
      super.styles,
      css`
        __kebab__-hourglass-game-icon {
          min-width: 0;
        }
      `,
    ];
  }
}
