import { Pipe, PipeTransform, inject } from '@angular/core';
import { CategoryType } from '../../../models/category';
import { UserSettings } from '../../../models/user-settings';
import { MoneyService } from '../../../services/money';

const MINUS_SIGN = '\u2212';

@Pipe({
  name: 'money',
})
export class MoneyPipe implements PipeTransform {
  private readonly moneyService = inject(MoneyService);

  transform(
    amountCents: number,
    settings: Pick<UserSettings, 'currency' | 'locale'>,
    type?: CategoryType,
  ): string {
    const signedCents: number = this.signedCents(amountCents, type);
    const formatted = this.moneyService.formatCents(
      signedCents,
      settings,
      type ? 'always' : 'auto',
    );

    // Intl émet un tiret ASCII ; le signe affiché est le moins typographique U+2212 (DESIGN_SYSTEM § 4.1).
    return formatted.replace('-', MINUS_SIGN);
  }

  private signedCents(amountCents: number, type?: CategoryType): number {
    switch (type) {
      case 'income':
        return Math.abs(amountCents);
      case 'expense':
      case 'saving':
        // L'épargne sort du solde disponible comme une dépense : même signe « − ».
        return -Math.abs(amountCents);
      case undefined:
        // Montant brut : sans type, rien à signer.
        return amountCents;
      default: {
        const unhandled: never = type;
        throw new Error(`Unhandled category type: ${String(unhandled)}`);
      }
    }
  }
}
