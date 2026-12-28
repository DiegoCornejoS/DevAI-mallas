import express from 'express';
import cors from 'cors';
import type { QuoteStore } from './storage/store.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from './middleware/auth.js';
import {
  tariffSchema,
  createQuoteSchema,
  rectifyMeasurementsSchema,
} from './validation/schemas.js';
import { calculateLinearMeters, calculatePrice } from './domain/pricing.js';
import { rectifyQuoteMeasurements } from './domain/rectification.js';
import { presentQuoteForRole, presentQuotesForRole } from './domain/presenter.js';

export function createApp(store: QuoteStore) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api', requireAuth);

  app.get('/api/tariff', requireRole(['admin']), (_req, res) => {
    res.json(store.getTariff());
  });

  app.put('/api/tariff', requireRole(['admin']), (req, res) => {
    const parsed = tariffSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'invalid_input',
        details: parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`),
      });
      return;
    }
    const updated = store.setTariff(parsed.data);
    res.json(updated);
  });

  app.post('/api/quotes', requireRole(['admin']), (req, res) => {
    const parsed = createQuoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'invalid_input',
        details: parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`),
      });
      return;
    }

    const tariff = store.getTariff();
    const linearMeters = calculateLinearMeters(parsed.data.spaces);
    const price = calculatePrice(linearMeters, parsed.data.pillars, tariff);

    const quote = store.addQuote({
      customerName: parsed.data.customerName,
      spaces: parsed.data.spaces,
      pillars: parsed.data.pillars,
      linearMeters,
      price,
      tariff,
      createdAt: new Date().toISOString(),
    });

    const role = (req as AuthenticatedRequest).role;
    res.status(201).json(presentQuoteForRole(quote, role));
  });

  app.get('/api/quotes', requireRole(['admin', 'installer']), (req, res) => {
    const role = (req as AuthenticatedRequest).role;
    res.json(presentQuotesForRole(store.listQuotes(), role));
  });

  app.get('/api/quotes/:id', requireRole(['admin', 'installer']), (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    const quote = store.getQuoteById(id);
    if (!quote) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    const role = (req as AuthenticatedRequest).role;
    res.json(presentQuoteForRole(quote, role));
  });

  app.patch('/api/quotes/:id/measurements', requireRole(['admin', 'installer']), (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    const quote = store.getQuoteById(id);
    if (!quote) {
      res.status(404).json({ error: 'not_found' });
      return;
    }

    const parsed = rectifyMeasurementsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'invalid_input',
        details: parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`),
      });
      return;
    }

    const updated = rectifyQuoteMeasurements(quote, parsed.data.spaces);
    store.updateQuote(updated);
    const role = (req as AuthenticatedRequest).role;
    res.json(presentQuoteForRole(updated, role));
  });

  return app;
}
