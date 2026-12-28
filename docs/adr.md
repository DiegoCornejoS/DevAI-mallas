# Decisiones Arquitectónicas (ADR)

## ADR-01: Dominio puro separado y aritmética en centímetros enteros
- **Decisión:** Isolar las reglas de precio, rectificación y proyección por rol en `backend/src/domain/` como funciones puras, calculando metros lineales y tolerancias en centímetros enteros (`1 m = 100 cm`).
- **Descartado:** Colocar el cálculo dentro de los controladores Express o usar punto flotante directo.
- **Por qué:** Permite probar las reglas sin servidor ni almacenamiento y evita bugs de precisión flotante en el límite exacto de `+2.00 ML`.

## ADR-02: Proyección única centralizada para la visibilidad por rol
- **Decisión:** Toda respuesta de cotización pasa por una única función `presentQuoteForRole(quote, role)` en `backend/src/domain/presenter.ts` que omite `price` y `tariff` para `installer`.
- **Descartado:** Filtrar campos manualmente en cada ruta o depender solo del frontend para ocultarlos.
- **Por qué:** Garantiza en el servidor que no haya fuga de precios y hace que cualquier cambio futuro a lo que ve el instalador se haga en un solo lugar.

## ADR-03: Persistencia en archivo JSON local con Express + Zod
- **Decisión:** Usar Express + Zod para el contrato REST y persistencia en un archivo JSON local (`backend/data/store.json`), manteniendo `backend/` y `frontend/` (React + Vite + TS) en un monorepo simple.
- **Descartado:** SQLite nativo, ORM o Docker.
- **Por qué:** Cumple el requisito sin dependencias nativas problemáticas en Windows, reduce la complejidad al mínimo necesario y permite inspeccionar el estado guardado directamente.
