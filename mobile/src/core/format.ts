export type MoneyParts = {
  currency: string;
  amount: string;
  text: string;
};

function buildMoneyParts(parts: Intl.NumberFormatPart[]): MoneyParts {
  let currency = '';
  let amount = '';
  let currencyFirst = true;

  for (const part of parts) {
    if (part.type === 'currency') {
      currency += part.value;
      if (amount) currencyFirst = false;
    } else if (part.type !== 'literal') {
      amount += part.value;
    }
  }

  const text = currencyFirst
    ? `${currency}\u00A0${amount}`
    : `${amount}\u00A0${currency}`;

  return { currency, amount, text };
}

export function formatMoneyParts(
  amount: string | number,
  currency = 'USD',
): MoneyParts {
  const value = typeof amount === 'string' ? Number(amount) : amount;
  const code = currency || 'USD';
  if (Number.isNaN(value)) {
    return { currency: code, amount: '—', text: `${code}\u00A0—` };
  }
  try {
    const parts = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
    }).formatToParts(value);
    return buildMoneyParts(parts);
  } catch {
    return {
      currency: code,
      amount: value.toFixed(2),
      text: `${code}\u00A0${value.toFixed(2)}`,
    };
  }
}

export function formatMoney(amount: string | number, currency = 'USD'): string {
  return formatMoneyParts(amount, currency).text;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function initials(name: string | undefined | null): string {
  if (!name) return 'S';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}
