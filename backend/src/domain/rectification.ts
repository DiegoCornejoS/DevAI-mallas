import type { Quote, Space } from './types.js';
import {
  calculateLinearMetersCm,
  calculatePriceFromCm,
  toCentimeters,
} from './pricing.js';

const UPWARD_TOLERANCE_CM = 200; // 2.00 ML exactos

export function rectifyQuoteMeasurements(quote: Quote, newSpaces: Space[]): Quote {
  const previousCm = toCentimeters(quote.linearMeters);
  const nextCm = calculateLinearMetersCm(newSpaces);
  const deltaCm = nextCm - previousCm;

  const shouldRecalculate = deltaCm < 0 || deltaCm > UPWARD_TOLERANCE_CM;
  const nextPrice = shouldRecalculate
    ? calculatePriceFromCm(nextCm, quote.pillars, quote.tariff)
    : quote.price;

  return {
    ...quote,
    spaces: newSpaces.map((s) => ({ lengthM: s.lengthM, widthM: s.widthM })),
    linearMeters: nextCm / 100,
    price: nextPrice,
  };
}
