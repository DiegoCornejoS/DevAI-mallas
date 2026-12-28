# Cotizador de Mallas de Seguridad

Aplicación web Full Stack (API REST + Frontend React) para gestionar cotizaciones de mallas de seguridad, conservar tarifas históricas, rectificar medidas con tolerancia de `+2 ML` y controlar la visibilidad de precios por rol (`X-Role: admin | installer`).

## Estructura del proyecto

- `backend/` — API REST en Node.js + Express + TypeScript + Zod + persistencia JSON (`backend/data/store.json`).
  - `src/domain/` — reglas puras de negocio (`pricing.ts`, `rectification.ts`, `presenter.ts`).
  - `tests/` — tests unitarios y de integración con Vitest y Supertest (`it('CA-NN: ...')`).
- `frontend/` — React + TypeScript + Vite que consume la API REST (proxy `/api` → `http://localhost:3000`).
- `docs/` — especificación (`spec.md`), decisiones arquitectónicas (`adr.md`), bitácora (`bitacora.md`) y sesiones (`sesiones/`).
- `AGENTS.md` — instrucciones para agentes de IA que trabajan en el repositorio.
- `Contexto/` — enunciado original en PDF y documento de inicio del proyecto.

## Cómo ejecutar

### Backend (`http://localhost:3000`)

```bash
cd backend
npm install
npm run dev
```

### Frontend (`http://localhost:5173`)

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

## Cómo correr los tests

```bash
cd backend
npm test
```

Para compilar ambos proyectos:

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

## Contrato resumido de la API

Todas las rutas requieren el header `X-Role: admin` o `X-Role: installer`.

| Método y ruta | Roles | Descripción |
|---|---|---|
| `GET /api/tariff` | `admin` | Obtiene la tarifa vigente |
| `PUT /api/tariff` | `admin` | Actualiza la tarifa vigente |
| `POST /api/quotes` | `admin` | Crea una cotización (`201`) |
| `GET /api/quotes` | `admin`, `installer` | Lista las cotizaciones |
| `GET /api/quotes/:id` | `admin`, `installer` | Detalle de una cotización |
| `PATCH /api/quotes/:id/measurements` | `admin`, `installer` | Rectifica medidas de una cotización |

## Qué quedó pendiente

- **Baja menor a 5 ML:** quedó registrada como pregunta abierta en `docs/spec.md` hasta confirmación del cliente; por ahora toda baja recalcula a la baja.
- **Git / Pull Request:** pendiente crear rama/commits hacia `main` y abrir el PR en GitHub.
- **Video demostrativo:** pendiente grabar (<5 min, ideal ~2 min) y agregar el enlace aquí.

## Video demostrativo

*(Enlace pendiente de agregar antes de la entrega.)*
