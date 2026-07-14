import AsyncStorage from '@react-native-async-storage/async-storage';

export type CurrencyOption = { code: string; label: string };

export const MAIN_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', label: 'US Dollar' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'British Pound' },
  { code: 'PKR', label: 'Pakistani Rupee' },
  { code: 'INR', label: 'Indian Rupee' },
  { code: 'AED', label: 'UAE Dirham' },
  { code: 'SAR', label: 'Saudi Riyal' },
  { code: 'CAD', label: 'Canadian Dollar' },
  { code: 'AUD', label: 'Australian Dollar' },
  { code: 'JPY', label: 'Japanese Yen' },
  { code: 'CHF', label: 'Swiss Franc' },
  { code: 'CNY', label: 'Chinese Yuan' },
];

export const ALL_CURRENCIES: CurrencyOption[] = [
  ...MAIN_CURRENCIES,
  { code: 'SGD', label: 'Singapore Dollar' },
  { code: 'HKD', label: 'Hong Kong Dollar' },
  { code: 'NZD', label: 'New Zealand Dollar' },
  { code: 'SEK', label: 'Swedish Krona' },
  { code: 'NOK', label: 'Norwegian Krone' },
  { code: 'DKK', label: 'Danish Krone' },
  { code: 'PLN', label: 'Polish Zloty' },
  { code: 'TRY', label: 'Turkish Lira' },
  { code: 'BRL', label: 'Brazilian Real' },
  { code: 'MXN', label: 'Mexican Peso' },
  { code: 'ZAR', label: 'South African Rand' },
  { code: 'NGN', label: 'Nigerian Naira' },
  { code: 'KES', label: 'Kenyan Shilling' },
  { code: 'EGP', label: 'Egyptian Pound' },
  { code: 'QAR', label: 'Qatari Riyal' },
  { code: 'KWD', label: 'Kuwaiti Dinar' },
  { code: 'BHD', label: 'Bahraini Dinar' },
  { code: 'OMR', label: 'Omani Rial' },
  { code: 'THB', label: 'Thai Baht' },
  { code: 'MYR', label: 'Malaysian Ringgit' },
  { code: 'IDR', label: 'Indonesian Rupiah' },
  { code: 'PHP', label: 'Philippine Peso' },
  { code: 'VND', label: 'Vietnamese Dong' },
  { code: 'KRW', label: 'South Korean Won' },
  { code: 'BDT', label: 'Bangladeshi Taka' },
  { code: 'LKR', label: 'Sri Lankan Rupee' },
  { code: 'GHS', label: 'Ghanaian Cedi' },
];

/** @deprecated Prefer MAIN_CURRENCIES */
export const CURRENCIES = MAIN_CURRENCIES;

const STORAGE_KEY = '@sterick/default_currency';
const MAIN_CODES = new Set(MAIN_CURRENCIES.map(c => c.code));

export async function getPreferredCurrency(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored && /^[A-Z]{3}$/.test(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'USD';
}

export async function setPreferredCurrency(code: string): Promise<void> {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) return;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // ignore
  }
}

export function resolveCurrency(code: string): CurrencyOption {
  const normalized = code.trim().toUpperCase();
  return (
    ALL_CURRENCIES.find(c => c.code === normalized) ?? {
      code: normalized,
      label: normalized,
    }
  );
}

export function searchCurrencies(query: string, extras: string[] = []): CurrencyOption[] {
  const q = query.trim().toLowerCase();
  const extraCodes = extras
    .map(code => code.trim().toUpperCase())
    .filter(code => /^[A-Z]{3}$/.test(code));

  if (!q) {
    const seen = new Set<string>();
    const list: CurrencyOption[] = [];
    const push = (option: CurrencyOption) => {
      if (seen.has(option.code)) return;
      seen.add(option.code);
      list.push(option);
    };
    for (const code of extraCodes) {
      if (!MAIN_CODES.has(code)) push(resolveCurrency(code));
    }
    for (const option of MAIN_CURRENCIES) push(option);
    return list;
  }

  const seen = new Set<string>();
  const catalog: CurrencyOption[] = [];
  const push = (option: CurrencyOption) => {
    if (seen.has(option.code)) return;
    seen.add(option.code);
    catalog.push(option);
  };
  for (const code of extraCodes) push(resolveCurrency(code));
  for (const option of ALL_CURRENCIES) push(option);

  return catalog.filter(
    c => c.code.toLowerCase().includes(q) || c.label.toLowerCase().includes(q),
  );
}

export function currencyOptions(current?: string): CurrencyOption[] {
  return searchCurrencies('', current ? [current] : []);
}
