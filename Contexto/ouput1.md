# Fase 0 — Diagnóstico Inicial

> **Estado:** No se modificó, creó ni eliminó ningún archivo. No se ejecutaron commits.  
> **Fuentes leídas:**
> - [Inicio.md](file:///c:/Users/dieal/OneDrive/Escritorio/Mallas/Contexto/Inicio.md) (586 líneas)
> - [DEVAI_FullStack_TareaPractica_2026-12-28_v01.pdf](file:///c:/Users/dieal/OneDrive/Escritorio/Mallas/Contexto/DEVAI_FullStack_TareaPractica_2026-12-28_v01.pdf) (8 páginas completas — **tiene prioridad** ante cualquier discrepancia)

---

## 1. Resumen ejecutivo

- **Hecho observado:** El repositorio está recién inicializado en blanco. Solo contiene la carpeta `Contexto/` con el enunciado original en PDF y el documento de inicio `Inicio.md`. No existe código fuente, `package.json`, configuración de TypeScript, tests, `README.md`, `AGENTS.md` ni documentación (`docs/`).
- **Fecha límite:** Martes 29 de diciembre de 2026 a las 18:00 (menos de 29 horas desde el 2026-12-28 12:55).
- **Prioridad crítica:** Según el PDF original, los mayores pesos de evaluación son: **30%** criterio/verificación (errores del agente en `docs/bitacora.md`), **20%** tests externos contra la API en `http://localhost:3000`, **20%** spec y tests escritos *antes* del código (`CA-NN`), **15%** arquitectura y ADR (`docs/adr.md` de máx. media página, 3 decisiones), y **15%** video explicativo (<5 min, ideal ~2 min).

---

## 2. Estado actual del repositorio

### Archivos existentes
- `c:\Users\dieal\OneDrive\Escritorio\Mallas\Contexto\DEVAI_FullStack_TareaPractica_2026-12-28_v01.pdf` (524 KB)
- `c:\Users\dieal\OneDrive\Escritorio\Mallas\Contexto\Inicio.md` (16.8 KB)

### Estado de Git
- **Rama actual:** `master` (sin commits aún).
- **Estado:** `Contexto/` figura como directorio sin seguimiento (`Untracked files`).
- **Remoto / `main`:** No hay commits ni rama `main` aún. El PDF pide entregar un repositorio privado en GitHub con el trabajo en una rama y un **Pull Request hacia `main`** en commits pequeños.

---

## 3. Tabla de cumplimiento de requisitos

*(Basado en el PDF original, que prevalece sobre `Inicio.md`.)*

| Requisito | Estado | Observación |
|---|---|---|
| Spec con `CA-NN` y preguntas abiertas (`docs/spec.md`) | Pendiente | Debe escribirse **antes** del código. Una página basta. |
| ADR (`docs/adr.md`) | Pendiente | Máx. media página, 3 decisiones (2-3 líneas cada una: qué se decidió, qué se descartó, por qué). |
| Contexto del agente (`AGENTS.md` y carpeta del agente) | Pendiente | Subir `AGENTS.md` en raíz y carpeta de contexto (explicar en `README.md` qué hay y para qué sirve). |
| Registro de sesiones (`docs/sesiones/`) | Pendiente | Exportado o resumen de cada prompt importante. |
| Bitácora (`docs/bitacora.md`) | Pendiente | **30% de la nota.** Registro honesto de errores detectados/corregidos y cómo se verificó. |
| API REST Node + TypeScript en `http://localhost:3000` | Pendiente | Contrato exacto: 6 rutas, `X-Role`, errores `400/401/403/404`. |
| Persistencia simple (SQLite o JSON) | Pendiente | Sin necesidad de Docker. |
| Validación de entradas (Zod sugerido) | Pendiente | Medidas > 0, máx. 2 decimales, pilares enteros ≥ 0, ≥ 1 espacio. |
| Autorización `X-Role: admin \| installer` | Pendiente | Falta o valor inválido → `401`; sin permiso → `403`. Instalador no ve ningún dato de precio. |
| Tests automatizados (Vitest o Jest) | Pendiente | **Escritos antes del código.** Nombre empieza con `it('CA-NN: ...')`. |
| Frontend React + TypeScript (Vite sugerido) | Pendiente | Crear cotización (espacios dinámicos + pilares + precio), listado/detalle, rectificar medidas, selector de rol, mostrar errores de la API. |
| `README.md` | Pendiente | Cómo correr app/tests, qué quedó pendiente, explicación breve de la carpeta de contexto y enlace al video. |
| Git: rama + PR hacia `main` | Pendiente | Actualmente en `master` sin commits. |
| Video explicativo (<5 min, ideal ~2 min) | Pendiente | Enlace en el `README.md` (no subir el video al repo). |

---

## 4. Detalles clave y discrepancias entre PDF e `Inicio.md`

1. **Contrato exacto de la API (solo en el PDF):**
   - `GET /api/tariff` (`admin`)
   - `PUT /api/tariff` (`admin`)
   - `POST /api/quotes` (`admin`, responde `201`)
   - `GET /api/quotes` (`admin`, `installer`)
   - `GET /api/quotes/:id` (`admin`, `installer`)
   - `PATCH /api/quotes/:id/measurements` (`admin`, `installer`) — cuerpo `{ "spaces": [ ... ] }`
2. **Formato exacto de respuestas y errores (solo en el PDF):**
   - Tarifa: `{ "minimumPrice": 79000, "pricePerMeter": 6500, "pricePerPillar": 20000 }`
   - Cotización (`admin`): `id`, `customerName`, `spaces: [{ lengthM, widthM }]`, `pillars`, `linearMeters`, `price`, `tariff`, `createdAt`.
   - Cotización (`installer`): **misma forma, pero sin ningún dato de precio** (omitir `price` y `tariff`).
   - Errores:
     - `400`: `{ "error": "invalid_input", "details": [...] }`
     - `401`: `{ "error": "unauthorized" }`
     - `403`: `{ "error": "forbidden" }`
     - `404`: `{ "error": "not_found" }`
3. **Longitud de `docs/adr.md`:** El PDF pide expresamente **máximo media página** con **3 decisiones** (2-3 líneas cada una). Esto prevalece sobre una documentación extensa que pueda interpretarse de `Inicio.md`.
4. **Nomenclatura de tests:** El PDF exige que cada test comience con su criterio: `it('CA-03: ...')`.
5. **Requisito de arquitectura para `installer`:** El PDF exige explícitamente que si mañana cambia lo que puede ver el instalador, sea fácil de cambiar y difícil de olvidar en alguna parte (una única función/proyección centralizada).
6. **Carpeta de contexto en el repo:** El PDF exige subir la carpeta de contexto completa y explicar en pocas líneas en el `README.md` qué contiene.
7. **Precision decimal y punto flotante:** Los espacios admiten hasta 2 decimales (centímetros). Por ejemplo, `2.3 + 2.7 = 5.0` y `(3.0 + 1.2) * 2 = 8.4`. En JavaScript, `18.4` vs `20.4` o `2.3 + 2.7` puede sufrir errores de punto flotante (`0.1 + 0.2 !== 0.3`). Conviene calcular en **centímetros enteros** o redondear de forma determinista antes de comparar tolerancia `<= 2 ML` y multiplicar por el precio por metro (montos en CLP enteros).

---

## 5. Riesgos técnicos y para la entrega

- **Riesgo alto — Orden de trabajo (TDD / Spec-first):** 20% de la nota evalúa que la spec y los tests se hayan escrito *antes* del código. Debemos mantener commits separados y cronológicos: primero `docs/spec.md`, luego tests (`it('CA-NN: ...')`), luego implementación.
- **Riesgo alto — Contratos externos:** Los evaluadores correrán sus propios tests contra `http://localhost:3000`. Cualquier diferencia en nombres de campos, códigos HTTP (`201`, `400`, `401`, `403`, `404`) o fuga de `price`/`tariff` para `installer` restará puntos directamente.
- **Riesgo medio — Punto flotante en tolerancia de 2 ML:** Un delta exacto de `2.00` ML podría evaluarse mal como `2.0000000000000036` si no se trabaja en centímetros enteros (`deltaCm <= 200`).
- **Riesgo medio — Rama `master` vs `main`:** El repo local está en `master` sin commits. Al crear el primer commit deberemos definir `main` como rama base y trabajar en una rama de feature para poder abrir el PR hacia `main`.
- **Riesgo de tiempo:** La fecha límite es mañana 29/12/2026 a las 18:00. Se recomienda evitar sobreingeniería (no Docker, no login real, no ORM pesado).

---

## 6. Arquitectura recomendada

Estructura simple en monorepo con TypeScript (npm workspaces o dos carpetas `backend/` y `frontend/` + `package.json` en raíz para correr todo fácilmente):

- **`backend/`** (Node.js + Express + TypeScript + Zod + Vitest):
  - `src/domain/`: reglas puras de negocio sin servidor ni BD (`pricing.ts`, `rectification.ts`, `presenter.ts` — proyección única por rol `admin`/`installer`).
  - `src/validation/`: esquemas Zod para tarifa, creación de cotización y rectificación.
  - `src/storage/`: persistencia simple en archivo JSON (fácil de inspeccionar, cero dependencias nativas en Windows).
  - `src/middleware/`: validación de `X-Role` y autorización (`401`/`403`), manejo de errores (`400`/`404`).
  - `src/routes/`: endpoints `/api/tariff` y `/api/quotes`.
  - `src/app.ts` y `src/server.ts` (puerto `3000`).
  - `tests/`: pruebas unitarias de dominio y de integración HTTP (`supertest`) con nombres `it('CA-NN: ...')`.
- **`frontend/`** (React + TypeScript + Vite):
  - Consumo directo de la API REST (sin duplicar lógica de cálculo de negocio).
  - Selector de rol (`admin` / `installer`) que envía el header `X-Role`.
  - Vistas simples: nueva cotización, listado/detalle de cotizaciones, formulario de rectificación de medidas, visualización de errores de validación de la API.
- **Documentación y contexto:** `docs/spec.md`, `docs/adr.md`, `docs/bitacora.md`, `docs/sesiones/`, `AGENTS.md`, `README.md`.

---

## 7. Plan de trabajo priorizado

1. **Fase 1 — Especificación y arquitectura:** Crear `docs/spec.md` (con `CA-01`..`CA-NN` y preguntas abiertas), `docs/adr.md` (máx. media página, 3 decisiones), `AGENTS.md` e inicializar `docs/bitacora.md` y `docs/sesiones/`.
2. **Fase 2 — Diseño y escritura de tests (antes del código):** Configurar `backend/` (TS + Vitest + Zod + Express) y escribir tests unitarios y de API con prefijo `CA-NN:`.
3. **Fase 3 — Implementación backend:** Dominio puro (cálculo en centímetros enteros + proyección por rol), validación, persistencia JSON, middleware `X-Role`, endpoints. Verificar que todos los tests pasen.
4. **Fase 4 — Implementación frontend:** Vite + React + TS consumiendo `http://localhost:3000` (con proxy o CORS configurado).
5. **Fase 5 — Revisión, verificación y entrega:** Pruebas completas, verificación manual de todos los endpoints y roles, actualización de `README.md`, `docs/bitacora.md`, `docs/sesiones/`, y preparación para PR hacia `main` y video (<5 min).

---

## 8. Estrategia de testing

- **Unitarios (dominio puro, sin servidor ni BD):**
  - Cálculo de ML y precio usando los 3 ejemplos exactos del cliente (`$119.000`, `$119.600`, `$79.000`).
  - Precio mínimo aplicado cuando `ML * pricePerMeter < minimumPrice`.
  - Rectificación: baja (`16.0` ML → `$104.000`), subida ≤ 2 ML (`20.0` ML → se mantiene `$119.600`), subida exacta de `+2.0` ML (se mantiene), subida > 2 ML (`21.0` ML → `$136.500`), y casos límite con decimales (`+2.01` ML).
  - Uso de tarifa histórica tras modificar la tarifa vigente.
  - Proyección por rol (`admin` incluye `price` y `tariff`; `installer` los omite completamente).
- **Integración (API HTTP con `supertest`):**
  - `401` sin `X-Role` o con valor inválido en todas las rutas.
  - `403` cuando `installer` intenta `GET /api/tariff`, `PUT /api/tariff` o `POST /api/quotes`.
  - `400` con `{ error: "invalid_input", details: [...] }` para medidas ≤ 0, > 2 decimales, pilares negativos/no enteros, lista de espacios vacía, etc.
  - `404` con `{ error: "not_found" }` para IDs inexistentes.
  - Flujo completo: crear cotización (`201`), cambiar tarifa, listar/ver detalle como `admin` e `installer`, rectificar medidas.

---

## 9. Preguntas abiertas detectadas

1. **Disminución menor a 5 ML:** El cliente comentó que *"si la baja es de menos de 5 metros, quizás no conviene bajar el precio"*, pero no lo ha confirmado. **Supuesto propuesto:** mientras no se confirme, aplicar la regla confirmada (cualquier baja de ML recalcula el precio a la baja).
2. **Redondeo de montos en CLP:** Si `ML * pricePerMeter` produjera decimales (p. ej. `10.02 * 6500` o con una tarifa personalizada), ¿se redondea al entero más cercano (`Math.round`), hacia arriba o hacia abajo? **Supuesto propuesto:** `Math.round` y documentarlo en `docs/spec.md`.
3. **Visibilidad de cotizaciones del instalador:** El PDF menciona "ve sus cotizaciones", pero el contrato de API no incluye un identificador de instalador ni autenticación real (solo `X-Role: installer`). **Supuesto propuesto:** el instalador ve todas las cotizaciones registradas, sin datos de precio ni tarifa.
4. **Rama inicial de Git:** El repo está en `master` sin commits. ¿Confirmas que usemos `main` como rama principal y trabajemos en una rama (ej. `feat/cotizador-mallas`) para el PR?

---

## Decisión requerida para continuar

¿Apruebas este diagnóstico, la arquitectura recomendada (Express + Zod + JSON en backend, React + Vite en frontend) y los supuestos para pasar a la **Fase 1 (Especificación y arquitectura)**?