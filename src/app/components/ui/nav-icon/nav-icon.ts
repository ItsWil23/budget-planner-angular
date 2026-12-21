import { Component, input } from '@angular/core';
import { NavItem } from '../../../models/navitem';

/** Icône décorative d'une entrée de navigation, partagée par la sidebar et la barre du bas. */
@Component({
  selector: 'app-nav-icon',
  templateUrl: './nav-icon.html',
  styleUrl: './nav-icon.scss',
})
export class NavIcon {
  readonly name = input.required<NavItem['icon']>();
}
