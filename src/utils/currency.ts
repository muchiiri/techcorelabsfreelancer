export type Currency = 'USD' | 'KES' | 'KWD' | 'AED';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  name: string;
  position: 'before' | 'after';
}

export const CURRENCIES: Record<Currency, CurrencyInfo> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    position: 'before',
  },
  KES: {
    code: 'KES',
    symbol: 'KSh',
    name: 'Kenyan Shilling',
    position: 'before',
  },
  KWD: {
    code: 'KWD',
    symbol: 'KWD',
    name: 'Kuwaiti Dinar',
    position: 'after',
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    name: 'UAE Dirham',
    position: 'after',
  },
};

export const formatCurrency = (amount: number | undefined | null, currency: Currency = 'USD'): string => {
  // Handle undefined, null, or NaN amounts
  if (amount === undefined || amount === null || isNaN(amount)) {
    amount = 0;
  }
  
  // Ensure currency is valid, fallback to USD if not
  const safeCurrency = CURRENCIES[currency as Currency] ? currency : 'USD';
  const currencyInfo = CURRENCIES[safeCurrency as Currency];
  
  // If still no currency info found, use USD as ultimate fallback
  const finalCurrencyInfo = currencyInfo || CURRENCIES.USD;
  
  const formattedAmount = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (finalCurrencyInfo.position === 'before') {
    return `${finalCurrencyInfo.symbol}${formattedAmount}`;
  } else {
    return `${formattedAmount} ${finalCurrencyInfo.symbol}`;
  }
};

export const getCurrencySymbol = (currency: Currency): string => {
  const safeCurrency = currency || 'USD';
  const currencyInfo = CURRENCIES[safeCurrency as Currency];
  return currencyInfo?.symbol || CURRENCIES.USD.symbol;
};

export const getCurrencyInfo = (currency: Currency): CurrencyInfo => {
  const safeCurrency = currency || 'USD';
  const currencyInfo = CURRENCIES[safeCurrency as Currency];
  return currencyInfo || CURRENCIES.USD;
};
