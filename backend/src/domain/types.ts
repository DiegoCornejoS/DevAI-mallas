export type Role = 'admin' | 'installer';

export interface Space {
  lengthM: number;
  widthM: number;
}

export interface Tariff {
  minimumPrice: number;
  pricePerMeter: number;
  pricePerPillar: number;
}

export interface Quote {
  id: number;
  customerName: string;
  spaces: Space[];
  pillars: number;
  linearMeters: number;
  price: number;
  tariff: Tariff;
  createdAt: string;
}

export interface InstallerQuoteView {
  id: number;
  customerName: string;
  spaces: Space[];
  pillars: number;
  linearMeters: number;
  createdAt: string;
}

export type QuoteView = Quote | InstallerQuoteView;
