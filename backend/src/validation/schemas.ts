import { z } from 'zod';

const atMostTwoDecimals = (value: number): boolean => {
  const scaled = value * 100;
  return Math.abs(scaled - Math.round(scaled)) < 1e-8;
};

export const spaceSchema = z.object({
  lengthM: z
    .number()
    .finite()
    .positive('lengthM must be greater than 0')
    .refine(atMostTwoDecimals, 'lengthM must have at most 2 decimal places'),
  widthM: z
    .number()
    .finite()
    .positive('widthM must be greater than 0')
    .refine(atMostTwoDecimals, 'widthM must have at most 2 decimal places'),
});

export const tariffSchema = z.object({
  minimumPrice: z.number().int('minimumPrice must be an integer').min(0),
  pricePerMeter: z.number().int('pricePerMeter must be an integer').min(0),
  pricePerPillar: z.number().int('pricePerPillar must be an integer').min(0),
});

export const createQuoteSchema = z.object({
  customerName: z.string().trim().min(1, 'customerName is required'),
  spaces: z.array(spaceSchema).min(1, 'At least one space is required'),
  pillars: z
    .number()
    .int('pillars must be an integer')
    .min(0, 'pillars cannot be negative'),
});

export const rectifyMeasurementsSchema = z.object({
  spaces: z.array(spaceSchema).min(1, 'At least one space is required'),
});
