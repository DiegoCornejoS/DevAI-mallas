# AGENTS.md — Instrucciones para agentes de IA

## Contexto del proyecto
Cotizador web Full Stack de mallas de seguridad (prueba técnica DevAI). El enunciado original en `Contexto/DEVAI_FullStack_TareaPractica_2026-12-28_v01.pdf` tiene prioridad absoluta sobre cualquier resumen.

## Arquitectura
- `backend/`: Node.js + Express + TypeScript + Zod + Vitest.
  - `src/domain/`: lógica de negocio pura (sin servidor ni BD).
    - `pricing.ts`: cálculo de ML (en centímetros enteros) y precio.
    - `rectification.ts`: regla de tolerancia de `+2 ML` con tarifa histórica.
    - `presenter.ts`: proyección única por rol (`admin` vs `installer`).
  - `src/validation/`: esquemas Zod (`tariff`, `createQuote`, `rectifyMeasurements`).
  - `src/storage/`: persistencia en JSON (`data/store.json`).
  - `src/middleware/`: autenticación simulada por header `X-Role` (`401`/`403`) y manejo de errores.
  - `src/routes/`: endpoints REST `/api/tariff` y `/api/quotes`.
  - `src/app.ts` / `src/server.ts`: instancia Express y servidor en puerto `3000`.
  - `tests/`: pruebas unitarias y de integración (`supertest`) con prefijo `it('CA-NN: ...')`.
- `frontend/`: React + TypeScript + Vite consumiendo la API REST (sin duplicar reglas de negocio).
- `docs/`: `spec.md`, `adr.md`, `bitacora.md`, `sesiones/`.

## Convenciones de código
- TypeScript estricto, sin `any` injustificados.
- Todo cálculo de metros lineales y deltas de rectificación se hace en centímetros enteros.
- Toda respuesta de cotización de la API debe pasar por `presentQuoteForRole(quote, role)`.
- Los nombres de los tests comienzan con el ID de criterio de aceptación: `it('CA-03: ...')`.
- No inventar reglas de negocio no confirmadas (ej. baja menor a 5 ML).

## Comandos
- Backend: `cd backend && npm run dev` / `npm test` / `npm run build`
- Frontend: `cd frontend && npm run dev` / `npm run build`

## Reglas de Git y seguridad
- No subir `.env`, secretos ni credenciales.
- No ejecutar operaciones destructivas (`git reset --hard`, borrar cambios existentes).
- Commits pequeños y descriptivos; trabajo en rama separada con PR hacia `main`.

## Procedimiento de revisión
- Verificar que todos los tests pasen (`npm test`) y que el contrato de la API coincida con `docs/spec.md`.
- Registrar errores detectados y correcciones honestamente en `docs/bitacora.md`.
