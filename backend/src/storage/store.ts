import fs from 'node:fs';
import path from 'node:path';
import type { Quote, Tariff } from '../domain/types.js';
import { INITIAL_TARIFF } from '../domain/pricing.js';

interface StoreData {
  nextId: number;
  tariff: Tariff;
  quotes: Quote[];
}

export interface QuoteStore {
  getTariff(): Tariff;
  setTariff(tariff: Tariff): Tariff;
  listQuotes(): Quote[];
  getQuoteById(id: number): Quote | undefined;
  addQuote(quote: Omit<Quote, 'id'>): Quote;
  updateQuote(quote: Quote): Quote;
}

function defaultData(): StoreData {
  return {
    nextId: 1,
    tariff: { ...INITIAL_TARIFF },
    quotes: [],
  };
}

export function createInMemoryStore(initial?: Partial<StoreData>): QuoteStore {
  const data: StoreData = {
    ...defaultData(),
    ...initial,
    tariff: initial?.tariff ? { ...initial.tariff } : { ...INITIAL_TARIFF },
    quotes: initial?.quotes ? [...initial.quotes] : [],
  };

  return {
    getTariff: () => ({ ...data.tariff }),
    setTariff: (tariff) => {
      data.tariff = { ...tariff };
      return { ...data.tariff };
    },
    listQuotes: () => data.quotes.map((q) => ({ ...q })),
    getQuoteById: (id) => {
      const found = data.quotes.find((q) => q.id === id);
      return found ? { ...found } : undefined;
    },
    addQuote: (quoteData) => {
      const quote: Quote = { ...quoteData, id: data.nextId++ };
      data.quotes.push(quote);
      return { ...quote };
    },
    updateQuote: (quote) => {
      const index = data.quotes.findIndex((q) => q.id === quote.id);
      if (index === -1) {
        throw new Error(`Quote ${quote.id} not found`);
      }
      data.quotes[index] = { ...quote };
      return { ...quote };
    },
  };
}

export function createJsonFileStore(filePath: string): QuoteStore {
  const resolved = path.resolve(filePath);
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let data: StoreData;
  if (fs.existsSync(resolved)) {
    const raw = fs.readFileSync(resolved, 'utf-8');
    data = JSON.parse(raw) as StoreData;
  } else {
    data = defaultData();
    fs.writeFileSync(resolved, JSON.stringify(data, null, 2), 'utf-8');
  }

  const persist = () => {
    fs.writeFileSync(resolved, JSON.stringify(data, null, 2), 'utf-8');
  };

  return {
    getTariff: () => ({ ...data.tariff }),
    setTariff: (tariff) => {
      data.tariff = { ...tariff };
      persist();
      return { ...data.tariff };
    },
    listQuotes: () => data.quotes.map((q) => ({ ...q })),
    getQuoteById: (id) => {
      const found = data.quotes.find((q) => q.id === id);
      return found ? { ...found } : undefined;
    },
    addQuote: (quoteData) => {
      const quote: Quote = { ...quoteData, id: data.nextId++ };
      data.quotes.push(quote);
      persist();
      return { ...quote };
    },
    updateQuote: (quote) => {
      const index = data.quotes.findIndex((q) => q.id === quote.id);
      if (index === -1) {
        throw new Error(`Quote ${quote.id} not found`);
      }
      data.quotes[index] = { ...quote };
      persist();
      return { ...quote };
    },
  };
}
