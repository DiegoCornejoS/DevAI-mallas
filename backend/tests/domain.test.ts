import { describe, it, expect } from 'vitest';
import {
  calculateLinearMeters,
  calculatePrice,
  INITIAL_TARIFF,
} from '../src/domain/pricing.js';
import { rectifyQuoteMeasurements } from '../src/domain/rectification.js';
import { presentQuoteForRole } from '../src/domain/presenter.js';
import type { Quote, Tariff } from '../src/domain/types.js';

describe('Dominio — Reglas de precio, rectificación y visibilidad por rol', () => {
  it('CA-01: calcula 10 ML y $119.000 para 2.3 x 2.7 con 2 pilares', () => {
    const ml = calculateLinearMeters([{ lengthM: 2.3, widthM: 2.7 }]);
    expect(ml).toBe(10);
    expect(calculatePrice(ml, 2, INITIAL_TARIFF)).toBe(119000);
  });

  it('CA-02: calcula 18.4 ML y $119.600 para 2.3 x 2.7 y 3.0 x 1.2 con 0 pilares', () => {
    const ml = calculateLinearMeters([
      { lengthM: 2.3, widthM: 2.7 },
      { lengthM: 3.0, widthM: 1.2 },
    ]);
    expect(ml).toBe(18.4);
    expect(calculatePrice(ml, 0, INITIAL_TARIFF)).toBe(119600);
  });

  it('CA-03: aplica precio mínimo de $79.000 para 1 x 1 con 0 pilares', () => {
    const ml = calculateLinearMeters([{ lengthM: 1, widthM: 1 }]);
    expect(ml).toBe(4);
    expect(calculatePrice(ml, 0, INITIAL_TARIFF)).toBe(79000);
  });

  it('CA-05: mantiene $119.600 cuando la rectificación sube +1.6 ML (18.4 -> 20.0)', () => {
    const baseQuote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [
        { lengthM: 2.3, widthM: 2.7 },
        { lengthM: 3.0, widthM: 1.2 },
      ],
      pillars: 0,
      linearMeters: 18.4,
      price: 119600,
      tariff: { ...INITIAL_TARIFF },
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    const updated = rectifyQuoteMeasurements(baseQuote, [{ lengthM: 5.0, widthM: 5.0 }]);
    expect(updated.linearMeters).toBe(20);
    expect(updated.price).toBe(119600);
  });

  it('CA-06: mantiene el precio exactamente en el límite de +2.00 ML (18.4 -> 20.4)', () => {
    const baseQuote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [
        { lengthM: 2.3, widthM: 2.7 },
        { lengthM: 3.0, widthM: 1.2 },
      ],
      pillars: 0,
      linearMeters: 18.4,
      price: 119600,
      tariff: { ...INITIAL_TARIFF },
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    // (5.2 + 5.0) * 2 = 20.4 ML (delta exacto +2.00 ML)
    const updated = rectifyQuoteMeasurements(baseQuote, [{ lengthM: 5.2, widthM: 5.0 }]);
    expect(updated.linearMeters).toBe(20.4);
    expect(updated.price).toBe(119600);
  });

  it('CA-07: recalcula al alza cuando la rectificación sube más de 2 ML (18.4 -> 21.0 y +2.01)', () => {
    const baseQuote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [
        { lengthM: 2.3, widthM: 2.7 },
        { lengthM: 3.0, widthM: 1.2 },
      ],
      pillars: 0,
      linearMeters: 18.4,
      price: 119600,
      tariff: { ...INITIAL_TARIFF },
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    const updated = rectifyQuoteMeasurements(baseQuote, [{ lengthM: 5.5, widthM: 5.0 }]);
    expect(updated.linearMeters).toBe(21);
    expect(updated.price).toBe(136500);
  });

  it('CA-08: recalcula a la baja cuando los ML disminuyen (18.4 -> 16.0)', () => {
    const baseQuote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [
        { lengthM: 2.3, widthM: 2.7 },
        { lengthM: 3.0, widthM: 1.2 },
      ],
      pillars: 0,
      linearMeters: 18.4,
      price: 119600,
      tariff: { ...INITIAL_TARIFF },
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    const updated = rectifyQuoteMeasurements(baseQuote, [{ lengthM: 4.0, widthM: 4.0 }]);
    expect(updated.linearMeters).toBe(16);
    expect(updated.price).toBe(104000);
  });

  it('CA-09: usa la tarifa histórica de la cotización y no una tarifa nueva', () => {
    const historicalTariff: Tariff = {
      minimumPrice: 79000,
      pricePerMeter: 6500,
      pricePerPillar: 20000,
    };
    const baseQuote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [
        { lengthM: 2.3, widthM: 2.7 },
        { lengthM: 3.0, widthM: 1.2 },
      ],
      pillars: 0,
      linearMeters: 18.4,
      price: 119600,
      tariff: historicalTariff,
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    const updated = rectifyQuoteMeasurements(baseQuote, [{ lengthM: 5.5, widthM: 5.0 }]);
    expect(updated.price).toBe(136500);
    expect(updated.tariff).toEqual(historicalTariff);
  });

  it('CA-12: oculta price y tariff para el rol installer y los mantiene para admin', () => {
    const quote: Quote = {
      id: 1,
      customerName: 'Ana Pérez',
      spaces: [{ lengthM: 2.3, widthM: 2.7 }],
      pillars: 2,
      linearMeters: 10,
      price: 119000,
      tariff: { ...INITIAL_TARIFF },
      createdAt: '2026-12-28T12:00:00.000Z',
    };

    const adminView = presentQuoteForRole(quote, 'admin');
    expect(adminView).toHaveProperty('price', 119000);
    expect(adminView).toHaveProperty('tariff');

    const installerView = presentQuoteForRole(quote, 'installer');
    expect(installerView).not.toHaveProperty('price');
    expect(installerView).not.toHaveProperty('tariff');
    expect(installerView.linearMeters).toBe(10);
  });
});
