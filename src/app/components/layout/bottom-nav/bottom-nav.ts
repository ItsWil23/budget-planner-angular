import { Component, DestroyRef, DOCUMENT, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NavIcon } from '../../ui/nav-icon/nav-icon';
import { NAV_ITEMS } from '../nav-items';
import { NavItem } from '../../../models/navitem';

/** Sous cette largeur, les libellés complets ne tiennent pas dans la barre. */
const FULL_LABELS_QUERY = '(min-width: 360px)';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe, NavIcon],
  templateUrl: './bottom-nav.html',
  styleUrl: './bottom-nav.scss',
})
export class BottomNav {
  protected readonly items = NAV_ITEMS;

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isCompact = signal(false);

  constructor() {
    this.trackCompactWidth();
  }

  protected labelKey(item: NavItem): string {
    const compactKey = this.isCompact() ? item.compactLabelKey : undefined;
    return compactKey ?? item.shortLabelKey ?? item.labelKey;
  }

  private trackCompactWidth(): void {
    const view = this.document.defaultView;
    if (!view || typeof view.matchMedia !== 'function') return;
    const query = view.matchMedia(FULL_LABELS_QUERY);
    const update = (): void => this.isCompact.set(!query.matches);
    update();
    query.addEventListener('change', update);
    this.destroyRef.onDestroy(() => query.removeEventListener('change', update));
  }
}
