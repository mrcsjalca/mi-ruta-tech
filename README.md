# Mi Ruta Tech

[Abrir Mi Ruta Tech en el móvil](https://mrcsjalca.github.io/mi-ruta-tech/)

La primera visita requiere conexión. Para volver desde la pantalla de inicio, utiliza la opción de instalación o de añadir a inicio de tu navegador. El progreso se guarda en ese dispositivo.

Prototipo web de un copiloto de carrera tech: convierte objetivos profesionales en misiones, evidencias, preparación de entrevistas y análisis de ofertas.

## Incluye

- Dashboard de progreso y siguiente acción.
- Proyecto Base con misiones y evidencias locales.
- Preparación de entrevistas basada en el trabajo realizado.
- Análisis de ofertas con competencias revisables.
- Mapa de oportunidad: encaje, brechas, tiempo estimado y rangos salariales orientativos.
- Coach de ruta con recomendaciones explicables.
- Modo oscuro, animaciones y persistencia local.
- PWA instalable con shell offline básico para sesiones sin conexión.

## Ejecutar

La demo es HTML/CSS/JS sin dependencias. Sirve `dist/` con cualquier servidor estático:

```text
npx serve dist
```

## Verificación

```text
node --test tests/domain.test.js
```

GitHub Actions ejecuta además la comprobación de sintaxis y los tests en cada `push` y pull request hacia `master`.

La lectura real de enlaces de LinkedIn y una IA remota requieren backend; la estrategia está documentada en [`docs/product-roadmap.md`](docs/product-roadmap.md).
