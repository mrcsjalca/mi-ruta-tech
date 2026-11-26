# Mi Ruta Tech — contrato de dominio

La demo web funciona como una primera implementación del dominio que después puede vivir en `shared` dentro de Kotlin Multiplatform.

## Qué pertenece al dominio

| Concepto | Implementación actual | Destino KMP |
| --- | --- | --- |
| Misión | `MiRutaDomain.missions` | `Mission.kt` |
| Progreso | `readProgress`, `saveProgress` | `ProgressRepository` |
| Reglas de extracción | `extractCompetencies` | `OfferAnalyzer` |
| Exportación/importación | `makeExport`, `importProgress` | `ProgressTransfer` |
| Estado de entrevista | `interviewAnswer` | `InterviewDraft` |

## Reglas de producto ya expresadas

1. La extracción de una oferta es una sugerencia revisable, no un requisito confirmado.
2. La persona puede conservar o corregir su progreso.
3. La primera versión no necesita cuenta ni backend: el progreso se guarda localmente.
4. El archivo exportado lleva `schemaVersion` para permitir migraciones futuras.

## Siguiente frontera técnica

- Sustituir `localStorage` por un repositorio local en `shared`.
- Añadir entidades `Evidence`, `SavedOffer` y `LearningGoal`.
- Reutilizar estas reglas desde SwiftUI, Jetpack Compose y la web.
- Añadir pruebas de contrato para que las tres interfaces presenten el mismo estado.
