import { Pipe, PipeTransform } from '@angular/core';
import { PropertyCurrency } from '../../core/enums';

@Pipe({
  name: 'currencyClp',
  standalone: true,
})
export class CurrencyClpPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    currency: PropertyCurrency = PropertyCurrency.CLP,
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numericValue = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(numericValue)) {
      return '';
    }

    if (currency === PropertyCurrency.UF) {
      const formattedUf = new Intl.NumberFormat('es-CL', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(numericValue);
      return `${formattedUf} UF`;
    }

    const formattedClp = new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numericValue);

    return formattedClp;
  }
}
