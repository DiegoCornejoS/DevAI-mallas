import type { Space, Tariff } from './types.js';

export const INITIAL_TARIFF: Tariff = {
  minimumPrice: 79000,
  pricePerMeter: 6500,
  pricePerPillar: 20000,
};

export function toCentimeters(meters: number): number {
  return Math.round(meters * 100);
}

export function calculateLinearMetersCm(spaces: Space[]): number {
  return spaces.reduce((totalCm, space) => {
    const lengthCm = toCentimeters(space.lengthM);
    const widthCm = toCentimeters(space.widthM);
    return totalCm + (lengthCm + widthCm) * 2;
  }, 0);
}

export function calculateLinearMeters(spaces: Space[]): number {
  return calculateLinearMetersCm(spaces) / 100;
}

export function calculatePriceFromCm(
  linearMetersCm: number,
  pillars: number,
  tariff: Tariff,
): number {
  const variablePrice = Math.round((linearMetersCm * tariff.pricePerMeter) / 100);
  const meshPrice = Math.max(tariff.minimumPrice, variablePrice);
  return meshPrice + pillars * tariff.pricePerPillar;
}

export function calculatePrice(
  linearMeters: number,
  pillars: number,
  tariff: Tariff,
): number {
  return calculatePriceFromCm(toCentimeters(linearMeters), pillars, tariff);
}
