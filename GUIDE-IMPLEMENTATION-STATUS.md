# Estado de las guías visuales — MC48

Última comprobación: 2026-12-25  
Rama: `premium-app-visual-redesign`

## Resultado verificado

- Fichas individuales en `exercise-guides.js`: **33**.
- Nombres de movimientos y calentamientos identificados en `routines-84.js`: **33**.
- Nombres sin correspondencia en el catálogo: **0**.
- Imágenes incorporadas: **0**.
- Imágenes aprobadas: **0**.
- Revisiones clínicas registradas: **0**.
- Datos de las rutinas modificados: **No**.

La comprobación de correspondencia se hizo comparando los nombres extraídos de las listas de ejercicios y los nombres normalizados de calentamiento con el catálogo. Los días de recuperación no se contabilizaron como movimientos. El movimiento alterno de brazos sentado se incluyó como entrada de resistencia.

## Cobertura visual por etapa

Como todavía hay **0 imágenes aprobadas**, ningún día con movimientos puede considerarse completo en su guía visual. El control de cobertura queda así:

| Etapa | Semanas | Días del programa | Días con guía visual completa |
|---|---:|---:|---:|
| 1 · Movilidad y coordinación | 1–3 | 1–21 | **0/21** |
| 2 · Resistencia | 4–6 | 22–42 | **0/21** |
| 3 · Fuerza | 7–9 | 43–63 | **0/21** |
| 4 · Consolidación | 10–12 | 64–84 | **0/21** |
| **Total** | **1–12** | **1–84** | **0/84** |

Este total expresa días que aún no tienen cobertura visual completa; no significa que un día de recuperación deba llevar imágenes de ejercicios.

## Implementación disponible

Cada ficha contiene campos separados para:
- Imagen y texto alternativo.
- Instrucciones de ejecución.
- Errores comunes.
- Observaciones de seguridad.
- Estado, revisor y fecha de validación clínica.

La aplicación presenta estos apartados como pendientes cuando no hay contenido aprobado. La biblioteca dispone de búsqueda, detalle individual y resumen de avance. En la vista de cada día se añadió un contador dinámico de ilustraciones aprobadas frente al total de movimientos identificados para ese día; los días sin movimientos catalogados se identifican por separado.

## Trabajo pendiente

1. Obtener validación clínica individual de los movimientos y de su adecuación al usuario.
2. Definir y aprobar la representación visual de cada movimiento.
3. Incorporar las imágenes aprobadas y sus textos alternativos.
4. Revisar correspondencia visual y calidad de las 33 fichas.
5. Probar navegación, visualización y funcionamiento en Android y escritorio.
6. Autorizar publicación y desplegar la rama después de superar las pruebas.

## Restricciones de publicación

Esta rama es de desarrollo. No se ha hecho merge a `main` ni se ha desplegado la nueva interfaz en GitHub Pages. El archivo `routines-84.js` conserva el SHA `ddfb2a7a16b6e53f69b41a6a18e500dc055d3287`.
