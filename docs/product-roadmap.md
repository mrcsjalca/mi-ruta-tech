# Mi Ruta Tech — dirección de producto recomendada

## Idea central

Mi Ruta Tech debería actuar como un copiloto de carrera: convierte una meta profesional en acciones pequeñas, conecta cada acción con una evidencia y reutiliza esa evidencia para preparar entrevistas y decidir qué aprender después.

La aplicación no debería limitarse a contestar preguntas. Cada interacción debe acabar en una acción guardable: una misión, una evidencia, una oferta analizada, una respuesta de entrevista o una decisión sobre qué dejar para más adelante.

## Análisis de ofertas desde LinkedIn

### Experiencia recomendada

1. La persona pega una URL pública de una oferta o usa compartir desde el móvil.
2. El sistema guarda URL, fuente, fecha de captura y el texto recuperado.
3. El backend intenta extraer el contenido; si LinkedIn requiere inicio de sesión o bloquea el acceso, la app ofrece pegar el texto como alternativa.
4. La extracción devuelve competencias, responsabilidades y nivel de confianza.
5. Nada queda confirmado hasta que la persona lo revisa.

No conviene intentar hacer scraping directamente desde el navegador: habría problemas de CORS, sesiones, cambios de HTML y cumplimiento de las condiciones de la plataforma. El cliente debe tratar el enlace como una entrada, y el backend como un conector controlado.

## Mini IA útil, no decorativa

La primera capa debe ser determinista y explicable:

- reglas para detectar tecnologías y responsabilidades;
- un grafo de competencias;
- evidencias y misiones que ya existen;
- una matriz de esfuerzo, impacto y tiempo disponible;
- un catálogo curado de cursos, documentación y proyectos.

La IA generativa puede añadirse después para redactar explicaciones, proponer variantes de una misión o practicar una entrevista. Debe recibir solo el contexto necesario, mostrar por qué recomienda algo y permitir que la persona descarte una sugerencia.

## Recomendaciones diarias

La pantalla Hoy debería generar como máximo tres sugerencias:

- una acción principal que quepa en el tiempo disponible;
- una evidencia que convenga guardar;
- una acción de carrera, como practicar una respuesta o revisar una brecha.

Después de varios días, puede añadir un radar semanal: competencias que aparecen repetidas en las ofertas guardadas, temas que se están dejando atrás y una propuesta de proyecto corto.

## Recordatorios y ofertas nuevas

La app puede recordar misiones, sesiones de entrevista y revisión semanal, siempre con consentimiento y horarios configurables. No debería vigilar LinkedIn sin una acción explícita de la persona. Para descubrir oportunidades, el camino más seguro es combinar ofertas que la persona comparte con fuentes o integraciones autorizadas.

## Widgets y personalización

Orden recomendado:

1. widgets dentro de la propia web: siguiente misión, progreso, brecha principal, bloques de foco de 15/30/45 minutos y bandeja Ahora/Después/Más adelante;
2. modo oscuro, color de acento y animaciones sutiles con respeto a `prefers-reduced-motion`;
3. widgets nativos de iOS y Android cuando exista la app móvil;
4. notificaciones locales y, más adelante, sincronización con cuenta.

## Prioridad de implementación

1. Enlace + texto de oferta con fallback claro.
2. Recomendaciones locales explicables — ya iniciadas como “Coach de ruta”.
3. Entidades persistentes `SavedOffer`, `Evidence`, `LearningGoal` y `Reminder`.
4. Catálogo de recursos y proyectos con etiquetas, esfuerzo y nivel.
5. Backend para recuperar ofertas y sincronizar dispositivos.
6. IA generativa con controles de privacidad y revisión humana.

## Economía de la oportunidad

La oferta debe mostrar tres cosas separadas:

- encaje actual con las evidencias guardadas;
- rango bruto anual orientativo por nivel;
- semanas estimadas para cerrar brechas con la dedicación declarada.

Como referencia inicial para backend en España, la guía TIC de Adecco 2026 sitúa Java Backend en 26–37k para junior, 38–55k para mid y 60–75k para senior. El Tech Career Report 2026 de Manfred sitúa la mediana junior en 25,5k y el backend ofrecido en 37,5k. InfoJobs-Esade recoge 37.760 € como promedio ofertado para programación en 2025. Son referencias de mercado: la aplicación debe mostrar fecha, país, fuente y advertencia de que no son promesas.

La motivación debe centrarse en desbloqueos verificables: “te faltan dos evidencias y una misión de testing para poder presentarte a este tipo de oferta”, no en prometer que un curso equivale automáticamente a un sueldo.

La meta salarial personal debe funcionar como una brújula, no como una promesa: la interfaz muestra la distancia hasta el objetivo y qué habilidades/evidencias acercan al siguiente tramo.

Fuentes de referencia consultadas:

- [Adecco — Guías Salariales 2026](https://www.adecco.com/-/jssmedia/project/adecco/adecco-es/guia-salarial/pdf/GGSS-2026-COMPLETA_ES-.pdf)
- [Manfred — Tech Career Report 2026](https://www.getmanfred.com/tech-career-report)
- [InfoJobs-Esade — Estado del mercado laboral en España 2025](https://recursos-humanos.infojobs.net/wp-content/uploads/2026/03/Informe_Mercado_Laboral_InfoJobs_Esade_2025_Digital.pdf)
