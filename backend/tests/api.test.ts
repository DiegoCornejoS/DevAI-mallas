import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createInMemoryStore } from '../src/storage/store.js';

describe('API REST — Contrato, autorización y persistencia', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp(createInMemoryStore());
  });

  it('CA-10: responde 401 si falta X-Role o tiene un valor inválido', async () => {
    const resMissing = await request(app).get('/api/quotes');
    expect(resMissing.status).toBe(401);
    expect(resMissing.body).toEqual({ error: 'unauthorized' });

    const resInvalid = await request(app).get('/api/tariff').set('X-Role', 'guest');
    expect(resInvalid.status).toBe(401);
    expect(resInvalid.body).toEqual({ error: 'unauthorized' });
  });

  it('CA-11: responde 403 cuando installer intenta rutas solo de admin', async () => {
    const getTariff = await request(app).get('/api/tariff').set('X-Role', 'installer');
    expect(getTariff.status).toBe(403);
    expect(getTariff.body).toEqual({ error: 'forbidden' });

    const putTariff = await request(app)
      .put('/api/tariff')
      .set('X-Role', 'installer')
      .send({ minimumPrice: 80000, pricePerMeter: 7000, pricePerPillar: 21000 });
    expect(putTariff.status).toBe(403);
    expect(putTariff.body).toEqual({ error: 'forbidden' });

    const postQuote = await request(app)
      .post('/api/quotes')
      .set('X-Role', 'installer')
      .send({
        customerName: 'Ana Pérez',
        spaces: [{ lengthM: 2.3, widthM: 2.7 }],
        pillars: 2,
      });
    expect(postQuote.status).toBe(403);
    expect(postQuote.body).toEqual({ error: 'forbidden' });
  });

  it('CA-01: admin crea cotización (201) y recibe linearMeters y price correctos', async () => {
    const res = await request(app)
      .post('/api/quotes')
      .set('X-Role', 'admin')
      .send({
        customerName: 'Ana Pérez',
        spaces: [{ lengthM: 2.3, widthM: 2.7 }],
        pillars: 2,
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
    expect(res.body.linearMeters).toBe(10);
    expect(res.body.price).toBe(119000);
    expect(res.body.tariff).toEqual({
      minimumPrice: 79000,
      pricePerMeter: 6500,
      pricePerPillar: 20000,
    });
  });

  it('CA-04: cambiar la tarifa vigente no altera cotizaciones existentes', async () => {
    await request(app)
      .post('/api/quotes')
      .set('X-Role', 'admin')
      .send({
        customerName: 'Ana Pérez',
        spaces: [
          { lengthM: 2.3, widthM: 2.7 },
          { lengthM: 3.0, widthM: 1.2 },
        ],
        pillars: 0,
      });

    const newTariff = { minimumPrice: 90000, pricePerMeter: 10000, pricePerPillar: 25000 };
    const putRes = await request(app)
      .put('/api/tariff')
      .set('X-Role', 'admin')
      .send(newTariff);
    expect(putRes.status).toBe(200);
    expect(putRes.body).toEqual(newTariff);

    const quoteRes = await request(app).get('/api/quotes/1').set('X-Role', 'admin');
    expect(quoteRes.status).toBe(200);
    expect(quoteRes.body.price).toBe(119600);
    expect(quoteRes.body.tariff).toEqual({
      minimumPrice: 79000,
      pricePerMeter: 6500,
      pricePerPillar: 20000,
    });
  });

  it('CA-12: installer no ve price ni tariff en listado, detalle ni rectificación', async () => {
    await request(app)
      .post('/api/quotes')
      .set('X-Role', 'admin')
      .send({
        customerName: 'Ana Pérez',
        spaces: [{ lengthM: 2.3, widthM: 2.7 }],
        pillars: 2,
      });

    const listRes = await request(app).get('/api/quotes').set('X-Role', 'installer');
    expect(listRes.status).toBe(200);
    expect(listRes.body[0]).not.toHaveProperty('price');
    expect(listRes.body[0]).not.toHaveProperty('tariff');

    const detailRes = await request(app).get('/api/quotes/1').set('X-Role', 'installer');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body).not.toHaveProperty('price');
    expect(detailRes.body).not.toHaveProperty('tariff');

    const patchRes = await request(app)
      .patch('/api/quotes/1/measurements')
      .set('X-Role', 'installer')
      .send({ spaces: [{ lengthM: 4.0, widthM: 4.0 }] });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.linearMeters).toBe(16);
    expect(patchRes.body).not.toHaveProperty('price');
    expect(patchRes.body).not.toHaveProperty('tariff');
  });

  it('CA-13: responde 400 invalid_input ante entradas inválidas', async () => {
    const cases = [
      { customerName: 'Ana', spaces: [], pillars: 0 },
      { customerName: 'Ana', spaces: [{ lengthM: 0, widthM: 2 }], pillars: 0 },
      { customerName: 'Ana', spaces: [{ lengthM: 2.345, widthM: 2 }], pillars: 0 },
      { customerName: 'Ana', spaces: [{ lengthM: 2, widthM: 2 }], pillars: -1 },
      { customerName: 'Ana', spaces: [{ lengthM: 2, widthM: 2 }], pillars: 1.5 },
    ];

    for (const payload of cases) {
      const res = await request(app).post('/api/quotes').set('X-Role', 'admin').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('invalid_input');
      expect(Array.isArray(res.body.details)).toBe(true);
    }
  });

  it('CA-14: responde 404 not_found si la cotización no existe', async () => {
    const res = await request(app).get('/api/quotes/999').set('X-Role', 'admin');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'not_found' });

    const patchRes = await request(app)
      .patch('/api/quotes/999/measurements')
      .set('X-Role', 'installer')
      .send({ spaces: [{ lengthM: 2, widthM: 2 }] });
    expect(patchRes.status).toBe(404);
    expect(patchRes.body).toEqual({ error: 'not_found' });
  });
});
