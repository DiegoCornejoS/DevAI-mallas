import type { Quote, QuoteView, Role } from './types.js';

/**
 * Única fuente de verdad para lo que puede ver cada rol.
 * Si mañana cambia la visibilidad del instalador, solo se edita esta función.
 */
export function presentQuoteForRole(quote: Quote, role: Role): QuoteView {
  if (role === 'installer') {
    return {
      id: quote.id,
      customerName: quote.customerName,
      spaces: quote.spaces,
      pillars: quote.pillars,
      linearMeters: quote.linearMeters,
      createdAt: quote.createdAt,
    };
  }
  return quote;
}

export function presentQuotesForRole(quotes: Quote[], role: Role): QuoteView[] {
  return quotes.map((q) => presentQuoteForRole(q, role));
}
