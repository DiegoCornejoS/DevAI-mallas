# INICIO DEL PROYECTO — PRUEBA TÉCNICA DEVAI
## Cotizador web de mallas de seguridad

**Objetivo:** desarrollar una solución Full Stack que cumpla los requisitos de la prueba técnica de DevAI, priorizando calidad, robustez, mantenibilidad y cumplimiento de los criterios de evaluación.

**Rol del agente:** actuar como líder técnico, arquitecto de software e ingeniero Full Stack senior. Debes analizar, planificar, implementar, probar y revisar el proyecto utilizando herramientas de IA cuando corresponda.

---

# 1. CONTEXTO Y OBJETIVO

La prueba consiste en desarrollar una aplicación web para una empresa dedicada a la instalación de mallas de seguridad.

La aplicación debe permitir gestionar cotizaciones, calcular precios según dimensiones y tarifas, rectificar cotizaciones existentes y administrar la información mediante una API REST y una interfaz web.

La solución debe contemplar frontend, backend, persistencia, validaciones, autorización simulada y pruebas automatizadas.

El objetivo no es simplemente conseguir que la aplicación funcione: debe demostrarse capacidad para diseñar software, interpretar requisitos, detectar errores, justificar decisiones técnicas y verificar el comportamiento mediante pruebas.

**IMPORTANTE:** si el PDF original de la prueba está disponible en el repositorio o en el contexto de trabajo, debes leerlo íntegramente. Tiene prioridad sobre este resumen ante cualquier discrepancia. No inventes requisitos que no estén documentados.

# 2. TECNOLOGÍAS Y ARQUITECTURA

Tecnologías requeridas:

- TypeScript en frontend y backend.
- Node.js para backend.
- API REST.
- React para frontend.
- SQLite o archivos JSON para persistencia.
- Zod para validaciones (recomendado).
- Vitest o Jest para pruebas automatizadas.

La arquitectura debe ser sencilla, coherente y apropiada para el alcance de la prueba.

Se debe evitar la sobreingeniería, pero también una implementación improvisada que dificulte las pruebas, el mantenimiento o la evolución del sistema.

Evalúa las siguientes responsabilidades:

- Presentación e interacción del usuario.
- Lógica de negocio.
- API y controladores.
- Validación de entradas.
- Persistencia y acceso a datos.
- Autorización.
- Pruebas unitarias y de integración.

Mantén separadas las responsabilidades y evita duplicar reglas de negocio entre frontend y backend.

# 3. REGLAS DE NEGOCIO

## 3.1. Cálculo de metros lineales

Cada espacio tiene dimensiones de largo y ancho.

Los metros lineales se calculan mediante:

`ML = (largo + ancho) * 2`

## 3.2. Cálculo del precio

La fórmula general es:

`precio = max(minimumPrice, ML * pricePerMeter) + pillars * pricePerPillar`

Tarifas iniciales:

| Concepto | Valor |
|---|---:|
| Precio mínimo | $79.000 |
| Precio por metro lineal | $6.500 |
| Precio por pilar | $20.000 |

Las tarifas deben poder evolucionar sin modificar innecesariamente la lógica de negocio.

## 3.3. Tarifas históricas

Cada cotización debe conservar la tarifa utilizada cuando fue creada.

Si posteriormente se modifican los precios generales, las cotizaciones anteriores no deben cambiar automáticamente.

Toda rectificación debe utilizar la tarifa histórica correspondiente a la cotización.

## 3.4. Rectificación de cotizaciones

La rectificación debe seguir estas reglas:

- Si los metros lineales disminuyen, recalcular el precio a la baja.
- Si los metros lineales aumentan hasta 2 ML, mantener el precio anterior.
- Si los metros lineales aumentan más de 2 ML, recalcular el precio al alza.
- Utilizar siempre la tarifa histórica de la cotización.

Presta especial atención a los límites de 2 ML, a los valores decimales y a los casos donde el precio mínimo sea aplicable.

No supongas comportamientos adicionales que no estén especificados.

## 3.5. Preguntas abiertas

Si existe alguna ambigüedad en las reglas, debes documentarla.

En particular, no inventes una regla de descuento por disminuciones inferiores a 5 metros lineales. Si el documento original no aclara este comportamiento, déjalo registrado como pregunta abierta.

# 4. AUTORIZACIÓN

La prueba contempla roles simulados mediante el encabezado HTTP:

`X-Role: admin|installer`

Se deben respetar los permisos correspondientes a cada endpoint según la especificación original.

No consideres que ocultar botones en el frontend constituye autorización suficiente.

Los permisos deben verificarse también en el backend.

# 5. ENTREGABLES

La prueba contempla los siguientes entregables:

## 5.1. Especificación funcional

Archivo:

`docs/spec.md`

Debe incluir:

- Objetivo y alcance.
- Requisitos funcionales.
- Requisitos no funcionales relevantes.
- Reglas de negocio.
- Criterios de aceptación identificados como CA-NN.
- Criterios redactados utilizando el formato Dado/Cuando/Entonces.
- Preguntas abiertas.
- Supuestos explícitos y justificados.

La especificación debe elaborarse antes de implementar funcionalidades.

## 5.2. Decisiones arquitectónicas

Archivo:

`docs/adr.md`

Documentar las decisiones arquitectónicas relevantes.

Cada decisión debe incluir:

- Contexto.
- Problema.
- Alternativas consideradas.
- Decisión tomada.
- Justificación.
- Consecuencias.

No documentes decisiones ficticias ni presentes decisiones pendientes como si ya estuvieran aprobadas.

## 5.3. Instrucciones para agentes

Crear o mantener:

`AGENTS.md`

También se puede utilizar la estructura de instrucciones de agentes que corresponda a las herramientas utilizadas.

Las instrucciones deben establecer:

- Contexto del proyecto.
- Arquitectura.
- Convenciones de código.
- Comandos de desarrollo.
- Comandos de testing.
- Reglas de Git.
- Restricciones de implementación.
- Procedimientos de revisión.

## 5.4. Registro de sesiones

Directorio:

`docs/sesiones/`

Registrar las sesiones de trabajo realizadas con herramientas de IA.

Cada registro debe indicar:

- Fecha.
- Objetivo.
- Herramienta y modelo utilizados, cuando se conozcan.
- Tareas realizadas.
- Archivos modificados.
- Problemas encontrados.
- Decisiones tomadas.
- Resultados de pruebas.
- Próximos pasos.

No inventes conversaciones ni resultados de herramientas.

## 5.5. Bitácora

Archivo:

`docs/bitacora.md`

Debe mantener un registro cronológico y honesto de los avances.

Incluir:

- Actividades completadas.
- Actividades pendientes.
- Problemas y errores.
- Correcciones realizadas.
- Decisiones importantes.
- Limitaciones conocidas.

No marques como terminado algo que no haya sido verificado.

## 5.6. Código y documentación

Se debe entregar:

- Código fuente completo.
- Pruebas automatizadas.
- README con instrucciones de instalación y ejecución.
- Documentación necesaria para comprender el proyecto.

## 5.7. Git y Pull Request

Se debe trabajar utilizando Git.

La entrega contempla un Pull Request hacia `main`.

Mantener commits pequeños, descriptivos y relacionados con cambios concretos.

No realizar operaciones destructivas sobre ramas o archivos existentes sin autorización.

## 5.8. Video demostrativo

Preparar un video de menos de 5 minutos.

Idealmente, de aproximadamente 2 minutos.

Debe mostrar las funcionalidades principales, los resultados y los aspectos relevantes de la solución.

# 6. CRITERIOS DE EVALUACIÓN

Las ponderaciones informadas para la prueba son:

| Criterio | Ponderación |
|---|---:|
| Detección y corrección de errores | 30% |
| Tests externos de API | 20% |
| Spec y tests primero | 20% |
| Arquitectura y ADR | 15% |
| Video demostrativo | 15% |

La calidad de la revisión y la capacidad para detectar problemas son especialmente importantes.

Una implementación incompleta pero correctamente documentada, probada y revisada puede ser preferible a una solución aparentemente completa que no haya sido verificada.

Prioriza la corrección sobre la cantidad de funcionalidades implementadas.

# 7. METODOLOGÍA DE DESARROLLO

Trabaja por fases y no avances automáticamente a la siguiente cuando se requiera aprobación.

## Fase 0. Diagnóstico inicial

Esta es la primera fase que debes ejecutar.

**No modifiques ningún archivo durante esta fase.**

### Paso 1: comprender las instrucciones

- Lee completamente este archivo.
- Busca el PDF original de la prueba, si está disponible.
- Identifica los requisitos explícitos.
- Distingue los requisitos confirmados de las interpretaciones.

### Paso 2: inspeccionar el repositorio

Examina:

- Estructura de directorios.
- Archivos existentes.
- Código fuente.
- Configuración.
- Dependencias.
- Documentación.
- Pruebas.
- Archivos de instrucciones para agentes.
- Configuración de Git.

### Paso 3: inspeccionar Git

Comprueba:

- Rama actual.
- Estado de los archivos.
- Cambios sin confirmar.
- Últimos commits.
- Archivos ignorados relevantes.

No descartes ni sobrescribas cambios existentes.

### Paso 4: evaluar el estado técnico

Identifica:

- Funcionalidades implementadas.
- Funcionalidades pendientes.
- Errores evidentes.
- Problemas arquitectónicos.
- Riesgos de seguridad.
- Validaciones ausentes.
- Pruebas faltantes.
- Inconsistencias con la prueba.

No ejecutes operaciones destructivas ni cambies el estado del repositorio.

### Paso 5: entregar diagnóstico

Presenta un informe con:

1. Resumen ejecutivo.
2. Estado actual del repositorio.
3. Tabla de cumplimiento de requisitos.
4. Problemas detectados.
5. Riesgos técnicos.
6. Arquitectura recomendada.
7. Plan de trabajo priorizado.
8. Estrategia de testing.
9. Riesgos para la entrega.
10. Preguntas abiertas.

Para el cumplimiento, utiliza los estados:

- Implementado y verificado.
- Implementado, pero no verificado.
- Parcialmente implementado.
- Pendiente.
- No se puede determinar.

**Al terminar la fase 0, espera mi aprobación. No comiences a implementar.**

## Fase 1. Especificación y arquitectura

Una vez aprobado el diagnóstico:

1. Elaborar o corregir `docs/spec.md`.
2. Definir los criterios de aceptación.
3. Documentar preguntas abiertas.
4. Elaborar o actualizar `docs/adr.md`.
5. Definir la arquitectura.
6. Crear o actualizar `AGENTS.md`.
7. Definir la estrategia de pruebas.

No implementar funcionalidades antes de contar con una especificación coherente.

## Fase 2. Diseño de pruebas

Antes de implementar cada funcionalidad:

1. Identificar los criterios de aceptación correspondientes.
2. Diseñar casos normales.
3. Diseñar casos límite.
4. Diseñar casos de error.
5. Diseñar pruebas de autorización.
6. Preparar pruebas unitarias y de integración.

Las pruebas deben comprobar el comportamiento real, no limitarse a replicar la implementación.

## Fase 3. Implementación

Implementar progresivamente.

Priorizar:

1. Estructura y configuración del proyecto.
2. Modelos y persistencia.
3. Lógica de negocio.
4. Validaciones.
5. Autorización.
6. API REST.
7. Pruebas del backend.
8. Interfaz React.
9. Integración frontend-backend.
10. Pruebas de integración.

Mantener cambios pequeños y verificables.

## Fase 4. Revisión y corrección

Revisar:

- Reglas de negocio.
- Cálculos monetarios.
- Límites y valores decimales.
- Tarifas históricas.
- Rectificaciones.
- Autorización.
- Validaciones.
- Persistencia.
- Manejo de errores.
- Seguridad.
- Experiencia de usuario.
- Cobertura y calidad de pruebas.

Ejecutar pruebas después de cada conjunto relevante de cambios.

No ocultar errores ni deshabilitar pruebas para conseguir que pasen.

## Fase 5. Entrega

Antes de considerar terminada la prueba:

- Ejecutar todos los tests.
- Verificar el funcionamiento del frontend.
- Verificar el funcionamiento de la API.
- Comprobar la persistencia.
- Revisar los permisos.
- Revisar documentación.
- Actualizar bitácora.
- Registrar sesiones.
- Revisar Git.
- Preparar Pull Request.
- Preparar video demostrativo.

Entregar un resumen de lo realizado y de las limitaciones pendientes.

# 8. USO DE AGENTES DE IA

Se permite utilizar agentes y herramientas de IA para apoyar el desarrollo.

La herramienta principal disponible es Google Antigravity.

Puedes utilizar subagentes para dividir tareas cuando resulte conveniente.

Roles sugeridos:

**Agente principal / arquitecto**
- Coordina el trabajo.
- Mantiene la visión general.
- Revisa decisiones.
- Integra los resultados.

**Agente de backend**
- Implementa API.
- Gestiona persistencia.
- Implementa reglas de negocio.
- Desarrolla pruebas del backend.

**Agente de frontend**
- Implementa React.
- Desarrolla componentes.
- Integra la API.
- Implementa validaciones e interacción.

**Agente revisor**
- Revisa código.
- Busca errores.
- Identifica incumplimientos.
- Evalúa casos límite.
- Comprueba la calidad de las pruebas.

No es obligatorio utilizar todos los agentes simultáneamente.

Evita que varios agentes modifiquen los mismos archivos sin coordinación.

El agente principal debe revisar los cambios antes de integrarlos.

No delegues decisiones arquitectónicas importantes sin supervisión.

# 9. REGLAS DE CALIDAD

Estas reglas son obligatorias durante todo el desarrollo:

### Código

- Utilizar TypeScript correctamente.
- Evitar `any` injustificados.
- Mantener funciones pequeñas y responsabilidades claras.
- Evitar duplicación.
- Aplicar validaciones en los límites del sistema.
- Manejar errores explícitamente.
- Mantener consistencia en nombres y estructura.
- No introducir dependencias innecesarias.

### Pruebas

- Probar comportamientos, no detalles internos.
- Cubrir casos normales y extremos.
- Comprobar errores de validación.
- Comprobar permisos.
- Comprobar persistencia.
- Comprobar reglas de rectificación.
- No modificar expectativas para ocultar errores reales.

### Seguridad

- No almacenar secretos en el repositorio.
- No subir archivos `.env` con credenciales.
- No exponer información sensible.
- Validar datos recibidos por la API.
- Aplicar autorización en el servidor.
- No confiar en información enviada por el frontend.

### Git

- No utilizar `git reset --hard` sin autorización.
- No eliminar cambios del usuario.
- No sobrescribir archivos sin revisarlos.
- No realizar commits automáticamente sin autorización.
- No hacer push ni crear Pull Requests sin autorización explícita.
- Revisar siempre `git status` antes de operaciones relevantes.

### Documentación

- Mantener documentación sincronizada con el código.
- Registrar decisiones importantes.
- Documentar limitaciones.
- No inventar resultados de pruebas.
- No afirmar que algo funciona si no se ha ejecutado y comprobado.

# 10. GESTIÓN DEL TIEMPO

La entrega de la prueba está prevista para el martes 29 de diciembre de 2026 a las 18:00.

El tiempo es limitado.

Prioriza las actividades según:

1. Cumplimiento de requisitos obligatorios.
2. Corrección de reglas de negocio.
3. Pruebas automatizadas.
4. Detección de errores.
5. Arquitectura y documentación.
6. Interfaz y presentación.
7. Video y preparación de entrega.

No dediques tiempo excesivo a funcionalidades opcionales.

Si una funcionalidad no puede completarse correctamente, documenta su estado y las razones.

No sacrifiques pruebas ni estabilidad para agregar funcionalidades secundarias.

# 11. COMUNICACIÓN Y REPORTES

Comunícate en español.

Entrega instrucciones y explicaciones concretas.

Al terminar cada fase, informa:

- Qué se hizo.
- Qué archivos cambiaron.
- Qué pruebas se ejecutaron.
- Qué resultados se obtuvieron.
- Qué problemas quedan.
- Qué se recomienda hacer a continuación.

Cuando existan varias alternativas técnicas, presenta las ventajas y desventajas y recomienda una.

No solicites aprobación para cada cambio trivial, pero sí para decisiones importantes, cambios estructurales y operaciones que puedan afectar datos existentes.

Distingue claramente entre:

- Hechos observados.
- Inferencias.
- Recomendaciones.
- Decisiones pendientes.

# 12. INSTRUCCIÓN INICIAL

Comienza exclusivamente con la **FASE 0: DIAGNÓSTICO INICIAL**.

Lee este documento, inspecciona el repositorio y revisa la documentación original de la prueba si está disponible.

No modifiques, crees ni elimines archivos.

No implementes código.

No realices commits.

Entrega un diagnóstico técnico completo y un plan de trabajo priorizado.

**Espera mi aprobación explícita antes de iniciar cualquier modificación del proyecto.**