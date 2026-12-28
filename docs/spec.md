# Especificación Funcional — Cotizador de Mallas de Seguridad

## 1. Objetivo y alcance

Aplicativo web (API REST + Frontend React) para cotizar mallas de seguridad de ventanas y balcones, conservar tarifas históricas por cotización, permitir rectificaciones en terreno y controlar la visibilidad de precios según el rol (`admin` o `installer`).

**Fuera de alcance:** autenticación real/login, base de datos externa o Docker, asignación individual de cotizaciones por instalador, descuentos no confirmados.

## 2. Conceptos y reglas de negocio

- **Espacio:** ventana o balcón medido en metros (`lengthM`, `widthM`), positivo, con hasta 2 decimales (centímetros).
- **Metros lineales (ML):**
  - Por espacio: `ML_espacio = (lengthM + widthM) * 2`
  - Por cotización: suma de los ML de todos sus espacios.
- **Tarifa vigente:** `{ minimumPrice, pricePerMeter, pricePerPillar }` en pesos chilenos (CLP) enteros. Valores iniciales: mínimo `$79.000`, por ML `$6.500`, por pilar `$20.000`.
- **Fórmula de precio:**
  `precio = max(minimumPrice, ML * pricePerMeter) + pillars * pricePerPillar`
- **Tarifa histórica:** cada cotización guarda la tarifa vigente al crearse. Cambiar la tarifa vigente no altera cotizaciones existentes ni futuras rectificaciones de las mismas.
- **Rectificación de medidas (`PATCH /api/quotes/:id/measurements`):** compara los nuevos ML con los ML vigentes de la cotización, usando siempre su tarifa histórica:
  - Si los ML **disminuyen** (`delta < 0`): recalcular el precio a la baja.
  - Si los ML **aumentan hasta 2 ML** (`0 <= delta <= 2`): mantener el precio anterior.
  - Si los ML **aumentan más de 2 ML** (`delta > 2`): recalcular el precio al alza.
- **Cálculo exacto:** los ML y deltas se calculan en centímetros enteros (`1 m = 100 cm`) para evitar errores de punto flotante (p. ej. `2.00` ML = `200 cm`). Si `ML * pricePerMeter` resulta decimal, se redondea con `Math.round` a entero CLP.

### Ejemplos de referencia del cliente

| Espacios | Pilares | ML | Precio |
|---|---:|---:|---:|
| `2.3 × 2.7` | 2 | `10` | `$119.000` |
| `2.3 × 2.7` y `3.0 × 1.2` | 0 | `18.4` | `$119.600` |
| `1 × 1` | 0 | `4` | `$79.000` |

Rectificaciones sobre `18.4 ML` (`$119.600`): `20.0 ML` (+1.6) → `$119.600`; `21.0 ML` (+2.6) → `$136.500`; `16.0 ML` (-2.4) → `$104.000`.

## 3. Roles y contrato de API (`http://localhost:3000`)

Todas las rutas exigen el header `X-Role: admin | installer`.

| Método y ruta | Roles permitidos | Respuesta exitosa |
|---|---|---|
| `GET /api/tariff` | `admin` | `200` tarifa vigente |
| `PUT /api/tariff` | `admin` | `200` tarifa actualizada |
| `POST /api/quotes` | `admin` | `201` cotización creada |
| `GET /api/quotes` | `admin`, `installer` | `200` lista de cotizaciones |
| `GET /api/quotes/:id` | `admin`, `installer` | `200` detalle de cotización |
| `PATCH /api/quotes/:id/measurements` | `admin`, `installer` | `200` cotización actualizada |

**Visibilidad por rol:** `admin` recibe `id`, `customerName`, `spaces`, `pillars`, `linearMeters`, `price`, `tariff`, `createdAt`. `installer` recibe la misma estructura **sin `price` ni `tariff`**.

**Errores estándar:**
- `400`: `{ "error": "invalid_input", "details": [...] }`
- `401`: `{ "error": "unauthorized" }`
- `403`: `{ "error": "forbidden" }`
- `404`: `{ "error": "not_found" }`

## 4. Criterios de aceptación

- **CA-01 (Cálculo normal):** Dado un espacio `2.3 × 2.7` y `2` pilares con tarifa inicial, cuando se crea la cotización, entonces `linearMeters` es `10` y `price` es `119000`.
- **CA-02 (Múltiples espacios):** Dados los espacios `2.3 × 2.7` y `3.0 × 1.2` con `0` pilares y tarifa inicial, cuando se crea la cotización, entonces `linearMeters` es `18.4` y `price` es `119600`.
- **CA-03 (Precio mínimo):** Dado un espacio `1 × 1` y `0` pilares con tarifa inicial, cuando se crea la cotización, entonces `linearMeters` es `4` y `price` es `79000`.
- **CA-04 (Tarifa histórica):** Dada una cotización creada con la tarifa inicial, cuando el `admin` actualiza la tarifa vigente con `PUT /api/tariff`, entonces la cotización existente conserva su `tariff` y su `price`.
- **CA-05 (Rectificación al alza dentro de tolerancia):** Dada una cotización de `18.4 ML` y `$119.600`, cuando se rectifica a `20.0 ML` (`+1.6`), entonces `linearMeters` pasa a `20` y `price` se mantiene en `119600`.
- **CA-06 (Rectificación exactamente en el límite +2 ML):** Dada una cotización de `18.4 ML`, cuando se rectifica a `20.4 ML` (`+2.00`), entonces `linearMeters` pasa a `20.4` y `price` se mantiene sin cambios.
- **CA-07 (Rectificación al alza sobre tolerancia):** Dada una cotización de `18.4 ML` y `$119.600`, cuando se rectifica a `21.0 ML` (`+2.6`), entonces `price` se recalcula a `136500` (y `+2.01 ML` también recalcula al alza).
- **CA-08 (Rectificación a la baja):** Dada una cotización de `18.4 ML` y `$119.600`, cuando se rectifica a `16.0 ML` (`-2.4`), entonces `price` se recalcula a `104000` respetando el precio mínimo si aplica.
- **CA-09 (Rectificación con tarifa histórica):** Dada una cotización creada con tarifa anterior, cuando se cambia la tarifa vigente y luego se rectifican sus medidas en más de `2 ML`, entonces el nuevo precio se calcula con la tarifa guardada en la cotización.
- **CA-10 (Autorización 401):** Dado un request a cualquier ruta `/api/*` sin header `X-Role` o con un valor distinto de `admin`/`installer`, cuando se envía, entonces responde `401` con `{ "error": "unauthorized" }`.
- **CA-11 (Autorización 403):** Dado el rol `installer`, cuando llama a `GET /api/tariff`, `PUT /api/tariff` o `POST /api/quotes`, entonces responde `403` con `{ "error": "forbidden" }`.
- **CA-12 (Proyección de rol installer):** Dado el rol `installer`, cuando consulta `GET /api/quotes`, `GET /api/quotes/:id` o `PATCH /api/quotes/:id/measurements`, entonces la respuesta no contiene `price` ni `tariff`.
- **CA-13 (Validación 400):** Dada una entrada inválida (medida `<= 0`, más de 2 decimales, pilares negativos o no enteros, `spaces` vacío, `customerName` vacío o tarifa inválida), cuando se envía a la API, entonces responde `400` con `{ "error": "invalid_input", "details": [...] }`.
- **CA-14 (No encontrado 404):** Dado un ID inexistente, cuando se llama a `GET /api/quotes/:id` o `PATCH /api/quotes/:id/measurements`, entonces responde `404` con `{ "error": "not_found" }`.

## 5. Preguntas abiertas

1. **Baja menor a 5 ML:** El cliente mencionó que *"si la baja es de menos de 5 metros, quizás no conviene bajar el precio"*, sin confirmarlo. **Decisión temporal:** aplicar la regla confirmada (toda baja recalcula a la baja) hasta nueva instrucción.
2. **Redondeo de CLP:** Si `ML * pricePerMeter` produce decimales, se asume `Math.round` al entero más cercano.
3. **Alcance de "sus cotizaciones" para instalador:** Sin login ni `installerId` en el contrato, el instalador visualiza todas las cotizaciones registradas (sin datos de precio ni tarifa).

## 6. Supuestos explícitos

- La tarifa inicial se carga automáticamente al iniciar el almacenamiento si no existe archivo de datos previo.
- Los IDs de cotización son enteros autoincrementales (`1, 2, 3...`).
- `createdAt` se guarda en formato ISO 8601 UTC (`new Date().toISOString()`).
- En la rectificación, los espacios recibidos reemplazan la lista de espacios de la cotización y actualizan `linearMeters` (y `price` según la regla de tolerancia).
