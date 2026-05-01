export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'NGN', symbol: '₦', label: 'NGN (₦)' },
  { code: 'KES', symbol: 'KSh', label: 'KES (KSh)' },
  { code: 'GHS', symbol: 'GH₵', label: 'GHS (GH₵)' },
  { code: 'ZAR', symbol: 'R', label: 'ZAR (R)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'BRL', symbol: 'R$', label: 'BRL (R$)' },
]

const SYMBOL_MAP: Record<string, string> = Object.fromEntries(
  CURRENCIES.map(({ code, symbol }) => [code, symbol])
)

export function currencySymbol(code: string): string {
  return SYMBOL_MAP[code] ?? code
}

export function formatAmount(amount: number, currency: string): string {
  const sym = currencySymbol(currency)
  if (amount >= 1_000_000_000) return `${sym}${(amount / 1_000_000_000).toFixed(1)}B`
  if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(0)}M`
  return `${sym}${amount.toLocaleString()}`
}
