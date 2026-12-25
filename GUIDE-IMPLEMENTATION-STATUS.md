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

## Implementación disponible

Cada ficha contiene campos separados para:
- Imagen y texto alternativo.
- Instrucciones de ejecución.
- Errores comunes.
- Observaciones de seguridad.
- Estado, revisor y fecha de validación clínica.

La aplicación presenta estos apartados como pendientes cuando no hay contenido aprobado. La biblioteca dispone de búsqueda, detalle individual y resumen de avance.

## Trabajo pendiente

1. Obtener validación clínica individual de los movimientos y de su adecuación al usuario.
2. Definir y aprobar la representación visual de cada movimiento.
3. Incorporar las imágenes aprobadas y sus textos alternativos.
4. Revisar correspondencia visual y calidad de las 33 fichas.
5. Probar navegación, visualización y funcionamiento en Android y escritorio.
6. Autorizar publicación y desplegar la rama después de superar las pruebas.

## Restricciones de publicación

Esta rama es de desarrollo. No se ha hecho merge a `main` ni se ha desplegado la nueva interfaz en GitHub Pages. El archivo `routines-84.js` conserva el SHA `ddfb2a7a16b6e53f69b41a6a18e500dc055d3287`.
