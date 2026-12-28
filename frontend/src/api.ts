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

export interface QuoteView {
  id: number;
  customerName: string;
  spaces: Space[];
  pillars: number;
  linearMeters: number;
  price?: number;
  tariff?: Tariff;
  createdAt: string;
}

export interface ApiError {
  error: string;
  details?: string[];
}

async function apiRequest<T>(
  path: string,
  role: Role,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Role': role,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({ error: 'unknown_error' }))) as ApiError;
    const message =
      body.details && body.details.length > 0
        ? `${body.error}: ${body.details.join(' | ')}`
        : body.error;
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function fetchTariff(role: Role): Promise<Tariff> {
  return apiRequest<Tariff>('/api/tariff', role);
}

export function updateTariff(role: Role, tariff: Tariff): Promise<Tariff> {
  return apiRequest<Tariff>('/api/tariff', role, {
    method: 'PUT',
    body: JSON.stringify(tariff),
  });
}

export function fetchQuotes(role: Role): Promise<QuoteView[]> {
  return apiRequest<QuoteView[]>('/api/quotes', role);
}

export function createQuote(
  role: Role,
  payload: { customerName: string; spaces: Space[]; pillars: number },
): Promise<QuoteView> {
  return apiRequest<QuoteView>('/api/quotes', role, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function rectifyMeasurements(
  role: Role,
  id: number,
  spaces: Space[],
): Promise<QuoteView> {
  return apiRequest<QuoteView>(`/api/quotes/${id}/measurements`, role, {
    method: 'PATCH',
    body: JSON.stringify({ spaces }),
  });
}
