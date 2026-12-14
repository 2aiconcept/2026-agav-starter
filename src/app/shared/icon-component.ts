import { Component, computed, input } from '@angular/core';
import { ICONS, IconName } from './icons-names';

@Component({
  selector: 'app-icon',
  styleUrl: './icon-component.css',
  templateUrl: './icon-component.html',
})
export class IconComponent {
  readonly name = input.required<IconName>();

  protected readonly iconClass = computed(() => ICONS[this.name()]);
}
