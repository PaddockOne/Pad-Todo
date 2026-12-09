import { Component, computed, input } from '@angular/core';
import {
  LucideArrowRight,
  LucideCheck,
  LucideChevronRight,
  LucideCopy,
  LucideDynamicIcon,
  LucideEllipsis,
  LucideGripVertical,
  LucideInfo,
  LucideLayers,
  LucideListFilter,
  LucideLoaderCircle,
  LucideLogOut,
  LucideMoon,
  LucidePanelLeft,
  LucidePencil,
  LucidePlus,
  LucideRefreshCw,
  LucideSearch,
  LucideSettings,
  LucideSun,
  LucideTextAlignStart,
  LucideTrash2,
  LucideX,
} from '@lucide/angular';

const icons = {
  arrow: LucideArrowRight,
  check: LucideCheck,
  chevron: LucideChevronRight,
  close: LucideX,
  copy: LucideCopy,
  filter: LucideListFilter,
  grip: LucideGripVertical,
  info: LucideInfo,
  layers: LucideLayers,
  loader: LucideLoaderCircle,
  logout: LucideLogOut,
  moon: LucideMoon,
  more: LucideEllipsis,
  panel: LucidePanelLeft,
  pencil: LucidePencil,
  plus: LucidePlus,
  refresh: LucideRefreshCw,
  search: LucideSearch,
  settings: LucideSettings,
  sun: LucideSun,
  text: LucideTextAlignStart,
  trash: LucideTrash2,
};

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  template: '<svg [lucideIcon]="icon()" aria-hidden="true" focusable="false"></svg>',
  styles: [
    ':host{display:inline-flex;width:18px;height:18px;flex:none;align-items:center}svg{width:100%;height:100%}',
  ],
})
export class Icon {
  readonly name = input<keyof typeof icons>('plus');
  protected readonly icon = computed(() => icons[this.name()]);
}
