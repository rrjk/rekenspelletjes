import { css } from 'lit';
import type { CSSResultArray } from 'lit';
import { customElement } from 'lit/decorators.js';

import {
  VariantIndexAppBase,
  type VariantSections,
} from '../IndexAppV2/VariantIndexAppBase';
import type { TimeCode } from '../TimeCodes';
import { render__Name__HourglassGameIcon } from './__Name__HourglassGameIcon';

type IndexPage = 'defaultPage';

const sections: VariantSections<IndexPage> = {
  defaultPage: __SECTIONS__,
};

const durations: TimeCode[] = __TIME_CODES__;

@customElement('__kebab__-index-app-v2')
export class __Name__IndexAppV2 extends VariantIndexAppBase<IndexPage> {
  protected get selectedPage(): IndexPage {
    return 'defaultPage';
  }

  protected get sectionsByPage(): VariantSections<IndexPage> {
    return sections;
  }

  protected override get timeCodes(): TimeCode[] {
    return durations;
  }

  protected get iconRenderer() {
    return render__Name__HourglassGameIcon;
  }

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
