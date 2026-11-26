# Mi Ruta Tech — prototipo web

Demo navegable de la primera versión de Mi Ruta Tech basada en la visión adjunta.

Incluye:

- Pantalla Hoy con siguiente actividad explicada y objetivo de tiempo.
- Proyecto Base con 8 misiones, evidencias y progreso local.
- Preparación de entrevista a partir de las misiones.
- Análisis de oferta con extracción revisable de competencias y brechas.
- Perfil con preferencias de acompañamiento.
- Persistencia en `localStorage` y exportación del progreso a JSON.
- Importación de progreso con validación de esquema.

## Capa de dominio

`domain.js` no conoce la interfaz: contiene las misiones, la extracción por reglas y el contrato de exportación/importación. Es el punto de partida para trasladar la lógica a `shared` en Kotlin Multiplatform.

Las pruebas del dominio están en `tests/domain.test.js` y la decisión de arquitectura está documentada en `docs/architecture.md`.

La dirección de producto para enlaces, recomendaciones, recordatorios, widgets y una futura IA está en `docs/product-roadmap.md`.

La sección de ofertas incluye un mapa de oportunidad con encaje, tiempo estimado y rangos salariales orientativos por nivel.

También permite guardar un enlace de oferta para dejarlo preparado para la futura recuperación desde backend, y configurar una meta salarial personal para medir distancia hasta el siguiente tramo.

El widget de foco ofrece bloques de 15, 30 o 45 minutos y registra la constancia local para que el siguiente paso sea visible y alcanzable.

La bandeja `Ahora / Después / Más adelante` ayuda a priorizar sin convertir cada recomendación en una urgencia.

La demo incluye un `manifest.webmanifest` y un service worker para poder instalarla como PWA y abrir el shell principal sin conexión.

## Ejecutar

Sirve la carpeta `dist` con cualquier servidor estático. Por ejemplo:

```text
npx serve dist
```

La demo no necesita backend ni cuenta. Es una base para validar el flujo antes de llevar los modelos y reglas a `shared` en Kotlin Multiplatform.
