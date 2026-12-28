# Bitácora del proyecto

Registro cronológico y honesto de avances, decisiones, errores detectados y verificaciones.

## 2026-12-28

### Fase 0 — Diagnóstico inicial
- Se leyó `Contexto/Inicio.md` y las 8 páginas del enunciado original `Contexto/DEVAI_FullStack_TareaPractica_2026-12-28_v01.pdf`.
- Se verificó el estado del repositorio (vacío, solo `Contexto/` sin seguimiento, rama `master` sin commits).
- **Hallazgo clave:** el PDF contiene el contrato exacto de la API (`http://localhost:3000`, 6 rutas, códigos `400/401/403/404`, formas JSON exactas), la restricción de `docs/adr.md` (máximo media página, 3 decisiones) y la convención de tests `it('CA-NN: ...')`. Todo esto se priorizó sobre el resumen de `Inicio.md`.
- **Riesgo detectado temprano:** usar punto flotante directo en JavaScript para calcular ML y la tolerancia exacta de `+2.00 ML` puede provocar errores (ej. `2.0000000000000036 > 2`). Se decidió operar en centímetros enteros desde el diseño.

### Fase 1 — Especificación y arquitectura
- Creados `docs/spec.md` (CA-01 a CA-14 en formato Dado/Cuando/Entonces y preguntas abiertas), `docs/adr.md` (3 decisiones en media página), `AGENTS.md` y `docs/sesiones/2026-12-28-sesion-01.md`.

### Fases 2 y 3 — Tests y backend
- Se configuró `backend/` (Express + Zod + Vitest + TypeScript) y se escribieron los tests unitarios (`tests/domain.test.ts`) y de integración (`tests/api.test.ts`) con prefijo `CA-NN:`.
- Se implementó el dominio puro en `backend/src/domain/` con aritmética en centímetros enteros (`pricing.ts`, `rectification.ts`) y proyección única por rol (`presenter.ts`).
- Se implementó validación con Zod (`schemas.ts`), almacenamiento JSON (`store.ts`), middleware `X-Role` (`auth.ts`) y las 6 rutas REST (`app.ts`).
- **Verificación ejecutada:** `npm test` → 2 archivos, **16/16 tests pasando**; `npm run build` → compilación TypeScript sin errores.

### Fases 4 y 5 — Frontend y documentación
- Se implementó `frontend/` con React + TypeScript + Vite: selector de rol (`admin`/`installer`), creación de cotizaciones con espacios dinámicos, editor de tarifa (`admin`), listado/detalle y rectificación de medidas, y visualización de errores de validación de la API.
- **Verificación ejecutada:** `npm run build` en `frontend/` → `tsc && vite build` sin errores (`dist/` generado).
- Se creó `README.md` y se actualizó esta bitácora.
- **Pendientes:** prueba manual extremo a extremo en navegador, commits/rama/PR hacia `main` y grabación del video explicativo (<5 min).
