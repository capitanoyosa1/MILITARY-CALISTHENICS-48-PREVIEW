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

## Auditoría de imágenes existentes en la rama

Se inspeccionó el árbol completo de archivos de `premium-app-visual-redesign` mediante el inventario recursivo de Git. Resultado: **no hay archivos de fotografías, ilustraciones o collages de ejercicios** en esta rama. Los únicos recursos visuales encontrados son `icons/icon.svg`; no representa ningún movimiento y no puede reutilizarse como guía de ejecución.

Por tanto, en esta rama no se encontró una ruta de imagen existente que pueda asignarse a los 33 movimientos. Las propuestas visuales generadas durante la conversación no forman parte del repositorio y no se contabilizan como recursos disponibles ni integrados.

## Regla de reutilización

Antes de crear una imagen nueva, revisar el inventario de recursos existente. Cada ficha tiene un `assetKey` estable (igual a su ID) y una política de reutilización: una sola imagen aprobada por movimiento. Si hay una imagen o collage aprobado que represente fielmente ese movimiento, asignar su ruta una sola vez a la ficha y reutilizarla en todas las apariciones, mostrando debajo la dosis correspondiente al día. Crear un recurso nuevo únicamente cuando no exista uno adecuado. No reutilizar imágenes solo por parecido de nombre o categoría.

## Continuación — cambios verificados

- `exercise-guides.js`: las 33 fichas incluyen `assetKey` estable y la política explícita de reutilización de una única imagen por movimiento.
- `app-premium.html`: cada tarjeta separa el nombre, el recurso visual y la dosis diaria. La misma ficha central alimenta todas las apariciones del movimiento.
- La imagen solo se muestra cuando el recurso tiene ruta y tanto el estado de la ficha como la revisión clínica están aprobados.
- Estado real de recursos: siguen siendo **0 imágenes incorporadas y 0 aprobadas**. No se crearon copias ni se modificaron las rutinas.
- Commits de esta continuación: `dc300f7` (dosis separada), `0ee7b5e` (clave de recurso reutilizable).

## Trabajo pendiente

1. Obtener validación clínica individual de los movimientos y de su adecuación al usuario.
2. Definir y aprobar la representación visual de cada movimiento.
3. Incorporar las imágenes aprobadas y sus textos alternativos.
4. Revisar correspondencia visual y calidad de las 33 fichas.
5. Probar navegación, visualización y funcionamiento en Android y escritorio.
6. Autorizar publicación y desplegar la rama después de superar las pruebas.

## Restricciones de publicación

Esta rama es de desarrollo. No se ha hecho merge a `main` ni se ha desplegado la nueva interfaz en GitHub Pages. El archivo `routines-84.js` conserva el SHA `ddfb2a7a16b6e53f69b41a6a18e500dc055d3287`.


## Continuación — identidad exacta antes de alias

- Se verificó que el catálogo distingue dos movimientos diferentes: `Elevación de puntas` (Trabajo muscular) y `Elevación de puntas de pies` (Fuerza funcional).
- Se corrigió el emparejamiento para buscar primero el nombre exacto normalizado y aplicar alias solo cuando no exista coincidencia exacta. Así se evita asignar por error una futura imagen de un movimiento distinto.
- Verificación de código: coincidencia exacta antes de alias, uso de la ficha central para la imagen y dosis diaria separada.
- Estado visual sin cambios: 0 imágenes integradas y 0 aprobadas. No se alteraron las rutinas.
- Commit de corrección: `c52154a`.

## Continuación — corrección de normalización Unicode

- En la revisión del emparejamiento se detectó que la expresión regular de normalización contenía barras invertidas duplicadas. Eso impedía eliminar de forma fiable los diacríticos combinados tras normalizar a NFD.
- Se corrigió la expresión para eliminar el rango Unicode U+0300–U+036F y conservar el resto de caracteres antes de comparar nombres exactos y alias.
- Se volvió a leer el archivo desde la rama y se confirmó que la expresión corregida quedó guardada.
- Commit: `c2579b9`.
- Este cambio corrige la comparación de nombres; no incorpora imágenes, no aprueba fichas y no modifica las rutinas. Los totales visuales permanecen en **0 imágenes integradas y 0 aprobadas**.

## Continuación — estado correcto en la biblioteca

- Se detectó que la lista de la biblioteca mostraba el texto fijo «Ficha pendiente» incluso si una ficha llegara a tener imagen y aprobación clínica registradas.
- Se cambió el rótulo para que derive del estado real de la ficha: «Guía visual aprobada» únicamente cuando existen ruta de imagen, estado aprobado y revisión clínica aprobada; en los demás casos muestra «Ficha pendiente de aprobación».
- Se volvió a leer el archivo actualizado y se verificó la presencia de ambas etiquetas condicionales.
- Commit: `49759c8`.
- Estado actual del catálogo: 33 fichas, 0 imágenes integradas, 0 aprobadas. No se modificó `routines-84.js`.

## Continuación — auditoría reproducible de los 84 días

- Se volvió a consultar el árbol recursivo de la rama: el inventario está completo (`truncated=false`) y no contiene archivos de imagen `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` o `.avif`.
- Se añadió `tests/guide-mapping-audit.js`, una prueba reproducible con Node.js que carga las rutinas y el catálogo, recorre los 84 días, comprueba nombres de ejercicios, calentamientos y resistencia, y protege la distinción entre «Elevación de puntas» y «Elevación de puntas de pies».
- La prueba quedó guardada y se volvió a leer desde GitHub. **No se ha ejecutado en un entorno Node.js**, por lo que todavía no se declara PASS.
- Commit de la prueba: `ae8ffcb`.
- Verificación de estado: `routines-84.js` conserva SHA `ddfb2a7a16b6e53f69b41a6a18e500dc055d3287`; no se han modificado rutinas ni cantidades.
- Imágenes disponibles en el árbol de la rama: **0**. Imágenes integradas y aprobadas: **0**.

## Continuación — ejecución automatizada pendiente

- Se añadió el workflow `.github/workflows/guide-mapping-audit.yml` para ejecutar `node tests/guide-mapping-audit.js` con Node.js 22 al cambiar los archivos de rutinas, catálogo o prueba en la rama de desarrollo, y también mediante ejecución manual.
- Commit del workflow: `c301c9e`.
- Se consultaron las ejecuciones asociadas al commit y todavía no aparece una ejecución de tipo `push`; por tanto, el resultado de la prueba sigue **sin verificar**. No se declara PASS.
- La prueba no modifica rutinas ni asigna imágenes. El despliegue de Pages sigue limitado a `main` en el workflow existente; no se ha publicado la rama de desarrollo.

## Continuación — ajuste del disparador de Actions

- Se amplió el disparador del workflow para que se ejecute con cada push a `premium-app-visual-redesign`, además de permitir ejecución manual. Así el commit de actualización del propio workflow debe poder disparar la comprobación sin depender de cambios en rutas concretas.
- Commit del ajuste: `d12ecdf`.
- Se consultaron las ejecuciones asociadas a ese commit mediante el endpoint de ejecuciones por SHA y evento `push`; la respuesta fue una lista vacía. No se puede confirmar si Actions omitió el evento, si el workflow aún no se activó o si existe otra restricción de ejecución. La prueba continúa **sin resultado**.
- La consulta de la página web de Actions no está disponible mediante el conector actual. No se declara ejecución ni PASS.
- No se han cambiado rutinas, cantidades, imágenes ni estado clínico de fichas.

## Continuación — corrección preventiva del test de alias

- Al revisar el script antes de considerar válida la auditoría, se detectó que la clave del alias de calentamiento `muñecas` no estaba normalizada igual que el texto de entrada. La normalización elimina diacríticos, por lo que la clave correcta es `munecas`.
- Se corrigió el alias en `tests/guide-mapping-audit.js` para que el test resuelva de forma consistente “muñecas” tras la normalización Unicode.
- Commit: `2727137`.
- Se consultó de nuevo GitHub Actions para ese SHA y evento `push`; no se devolvió ninguna ejecución. El test todavía no tiene resultado verificable (ni PASS ni FAIL).
- No se modificó `routines-84.js`, el catálogo de ejercicios, dosis ni recursos visuales.

## Auditoría automatizada de correspondencia — PASS

- Ejecución confirmada en GitHub Actions: workflow `Audit 84-day guide mapping`, run `51844886274`, job `160283938074`.
- Commit auditado: `b501dfd65911697194ae3cf942f60af093efb42a`.
- Estado del workflow y del job: `completed / success`.
- Resultado del script: **PASS**.
- Días auditados: **84**.
- Fichas del catálogo: **33**.
- Fichas distintas utilizadas: **33**.
- Ocurrencias de movimientos en rutinas: **412**.
- Ocurrencias de calentamiento: **180**.
- Ocurrencias de resistencia: **45**.
- Días con calentamiento de recuperación: **24**.
- Correspondencias sin resolver: **0**.
- La prueba confirma la correspondencia textual entre los movimientos detectados en las rutinas y las fichas del catálogo. **No** valida la ejecución clínica, la exactitud de futuras ilustraciones ni la cobertura visual.
- Estado visual permanece: 0 imágenes integradas, 0 aprobadas y 0 días con guía visual completa. No se modificaron las rutinas ni sus dosis.

## Auditoría de recursos visuales existentes — revisión del árbol completo

- Se volvió a consultar el árbol Git recursivo de la rama `premium-app-visual-redesign`; GitHub devolvió `truncated=false` y **15 archivos** en total.
- Archivos de imagen raster (PNG, JPG/JPEG, WEBP, GIF, AVIF, BMP y TIFF): **0**.
- Archivos SVG: **1**, `icons/icon.svg`. Se abrió e inspeccionó su contenido: es un icono de aplicación con estrella y texto “48+”; no representa ningún ejercicio y no es apto como guía de movimiento.
- Resultado de reutilización: no existe ningún recurso visual de ejercicio en el árbol actual que pueda asignarse a las 33 fichas.
- No se creó ni incorporó ninguna imagen, no se modificó ninguna asignación y no se alteró ninguna rutina.
- Esta comprobación cubre el árbol completo de esta rama, no otras ramas ni archivos externos al repositorio.


## Frecuencia de uso de las 33 fichas — CI PASS

- Ejecución confirmada: run `51845276020`, job `160285175604`, commit `69fd2eeb7f3278ceca744d805463f5f636b9accb`; estado `completed / success`.
- Resultado: 84 días auditados, 33 fichas distintas utilizadas, 412 apariciones en rutinas, 180 en calentamientos y 45 en resistencia; 0 correspondencias sin resolver.
- Total: **637 apariciones** distribuidas entre las 33 fichas. La tabla detallada y ordenada por frecuencia está en `VISUAL-ASSET-AUDIT-33.md`.
- La frecuencia permite priorizar el orden de preparación de recursos. No equivale a dosis/repeticiones, no valida la técnica clínica y no cambia el estado de ninguna ficha.
- Estado visual no cambia: **0 imágenes integradas, 0 aprobadas, 0 revisiones clínicas registradas**. Rutinas y dosis intactas.


## Control de aprobación visual reforzado en la interfaz

- Se centralizó el criterio de aprobación en `isGuideApproved(item)` y se reutiliza en la tarjeta diaria, el detalle de biblioteca, el contador y el estado de cada ficha.
- Una guía solo se considera aprobada si tiene ruta de imagen no vacía, texto alternativo no vacío, estado de ficha `Aprobada`, revisión clínica `Aprobada`, nombre del revisor y fecha de revisión.
- Se eliminó el alias de respaldo que podía relacionar «Elevación de puntas» con «Elevación de puntas de pies». La búsqueda ahora exige coincidencia exacta normalizada con el nombre de catálogo. Los nombres distintos no se cruzan automáticamente.
- Verificación estática del archivo guardado: los 11 controles inspeccionados están presentes (criterio central, imagen, alt, revisor, fecha, coincidencia exacta y uso del criterio en las cuatro vistas).
- Commit: `e01db39`.
- El catálogo sigue sin imágenes ni aprobaciones: 0/33. Este endurecimiento no crea ni aprueba contenido y no modifica las rutinas ni sus dosis.


## Auditoría de interfaz de guías — CI PASS

- Se añadió `tests/guide-ui-audit.js` y se integró al workflow de auditoría junto a la prueba de correspondencia de los 84 días.
- Ejecución confirmada en GitHub Actions: run **51880474710**, job **160398397651**, commit auditado **1f8e701a67fcee43e69cfd00775892c49f236044**.
- Estado del workflow y del job: **completed / success**.
- Resultado de la prueba de interfaz: **PASS, 12/12 controles**.
- Los controles comprueban sintaxis del JavaScript inline, condición central de aprobación (ruta, texto alternativo, estado de ficha, revisión clínica, revisor y fecha), uso de esa condición en tarjetas/detalle/biblioteca/cobertura diaria, coincidencia exacta normalizada, ausencia del alias cruzado entre los dos movimientos de elevación de puntas, separación de dosis y advertencia para fichas pendientes.
- Alcance: auditoría estática de código y sintaxis; no es una prueba visual en navegador, no valida la ejecución clínica y no valida ilustraciones.
- Commits: `af867b2` (alta inicial del test), `2f47416` (corrección de expresiones regulares), `1f8e701` (integración en CI).
- La prueba de correspondencia de rutinas también terminó correctamente dentro del mismo workflow.
- Estado visual sin cambios: **0/33 imágenes incorporadas o aprobadas**. No se modificaron rutinas ni dosis, no se hizo merge a `main` y no se desplegó la rama.


## Auditoría ampliada de identidad y cobertura diaria — CI PASS

- Se amplió `tests/guide-mapping-audit.js` para revisar unicidad de IDs y nombres normalizados, uso de todas las fichas, apariciones por jornada y conciliación de los totales diarios.
- Ejecución confirmada en GitHub Actions: run **51880692573**, job **160399096324**, commit auditado **444fb19e06fdce9a13be3c90490a61d7f8bc85da**.
- Estado del workflow y del job: **completed / success**.
- Resultado: **PASS**.
- Días recorridos: **84/84**.
- Fichas catalogadas: **33**; IDs únicos: **33**; nombres normalizados únicos: **33**.
- Fichas utilizadas al menos una vez: **33/33**; fichas sin apariciones: **0**.
- Apariciones de movimientos en rutinas: **412**.
- Apariciones de calentamiento: **180**.
- Apariciones de resistencia: **45**.
- Total de apariciones asociadas a fichas: **637**.
- Correspondencias sin resolver: **0**.
- Se identificaron **24** calentamientos marcados como recuperación. La auditoría no los equipara automáticamente con días sin movimientos: los recuentos diarios se informan por separado y no se reinterpretan como descanso absoluto.
- La prueba protege también la identidad separada de «Elevación de puntas» y «Elevación de puntas de pies».
- Alcance: correspondencia textual, unicidad de identidad y frecuencia de uso. No certifica técnica de ejecución, indicación clínica ni calidad de futuras imágenes.
- Commit de ampliación: `5afb3a4`; corrección de la condición de recuperación: `444fb19`.
- Se mantiene el estado visual: **0 imágenes integradas y 0 aprobadas**. No se modificaron `routines-84.js`, las dosis ni las prescripciones de rutina. No se hizo merge a `main` ni se desplegó la rama.



## Inventario técnico de las 33 fichas — CI PASS

- Se añadió `tests/guide-technical-completeness-audit.js` y se integró al workflow `.github/workflows/guide-mapping-audit.yml`.
- Ejecución confirmada: run **51880945444**, job **160399902150**, commit auditado **0d547d17837028b0b5539ac3bb0f6f14ef27334a**.
- Estado del workflow/job: **completed / success**. La auditoría de correspondencia de 84 días y la auditoría de interfaz también finalizaron correctamente en esta ejecución.
- Catálogo: **33 fichas**, **33 IDs únicos**, **33 nombres normalizados únicos**, **0 fichas sin identidad básica**.
- Cobertura de campos: instrucciones `steps` **0/33**; errores comunes `commonErrors` **0/33**; notas de seguridad `safetyNotes` **0/33**; imagen `image` **0/33**; texto alternativo `imageAlt` **0/33**.
- Revisiones clínicas completas registradas: **0/33**. Estado de revisión: **Pendiente en 33/33**; no hay revisor ni fecha registrados.
- La prueba informa los campos faltantes por ficha y comprueba estructura, identidad y estados; no inventa instrucciones ni cambia el catálogo.
- Alcance: inventario de integridad documental, no evaluación clínica ni visual. No se han añadido imágenes, no se han aprobado fichas y no se han modificado rutinas ni dosis.


## Revalidación de la interfaz y del inventario — CI PASS (25-12-2026)

- Ejecución más reciente confirmada: GitHub Actions run **51881735725**, job **160402407972**, commit **ace033af389dc0d2b2303c3082f0894952849aa2**.
- Workflow: `Audit 84-day guide mapping`; estado del run/job: `completed / success`.
- Auditoría de correspondencia: **PASS**; 84 días, 33 fichas únicas utilizadas, 412 apariciones de rutina, 180 de calentamiento y 45 de resistencia; 637 apariciones y 0 correspondencias sin resolver.
- Auditoría estática de interfaz: **PASS, 17/17 controles**. También se validó la sintaxis del JavaScript inline.
- Inventario técnico: el test se ejecutó correctamente, pero el resultado de datos sigue siendo **PENDING-DATA-INVENTORY**: instrucciones 0/33, errores comunes 0/33, notas de seguridad 0/33, imágenes 0/33, textos alternativos 0/33 y revisiones clínicas completas 0/33.
- Los 17 controles son comprobaciones estáticas de código y sintaxis; **no** constituyen una prueba real de interacción, diseño o visualización en navegador/Android.
- No se modificaron rutinas ni dosis. No se incorporaron ni aprobaron imágenes. No se hizo merge a `main` ni se desplegó esta rama.
- Enlace de evidencia: https://github.com/capitanoyosa1/MILITARY-CALISTHENICS-48-PREVIEW/actions/runs/51881735725


## Navegación funcional — calendario de 84 días (25-12-2026)

- Se detectó que la pestaña «Calendario» solo enfocaba el selector de día y no presentaba un calendario. Se implementó una vista de calendario con 84 botones, agrupados visualmente por semana.
- Al seleccionar un día, la vista abre la rutina de ese día mediante la función existente de renderizado; no altera el contenido ni las dosis.
- La pestaña anteriormente rotulada «Notas» se renombró «Aviso», porque su acción lleva al aviso informativo al pie de la página y no ofrece un bloc de notas.
- Commits de implementación: `0bc2628` (calendario), `ba7f036` (etiqueta Aviso); prueba estática añadida en `c3d1bdf`.
- La ejecución CI para esos commits no apareció en la consulta de ejecuciones por SHA/evento push. Por ello, la nueva navegación está implementada en el código, pero **aún no se declara CI PASS ni prueba de navegador/Android**.
- No se modificaron rutinas ni dosis, no se añadieron imágenes y no se hizo merge/despliegue.


## Revalidación y preservación de las rutinas — 26-12-2026

- Rama verificada: `premium-data-integrity-fixes-2026-12-26`.
- Commit verificado: `f268a82bd10078aef7344e757623d93788ce1c3f`.
- GitHub Actions run **51931834545**, job **160562378765**: `completed / success`.
- Pasaron las pruebas de mapeo de los 84 días, preservación contra la versión original de `main`, interfaz/JavaScript de guías, inventario técnico de fichas y respaldo/restauración.
- La prueba nueva de preservación compara el contenido renderizado de los 84 días contra el archivo original de `main`, excluyendo solamente el aviso informativo y el resumen gráfico. Confirma que movimientos, cantidades, calentamientos y descansos no cambiaron.
- La prueba ampliada de respaldo/restauración comprueba combinación de datos antiguos y actuales para perfil, controles diarios, progreso, extras de alimentación y jornadas laborales. Conserva los valores existentes y añade solo campos o fechas faltantes.
- Los avisos activos de las vistas de semana y resumen diario ya no indican que falte autorización médica.
- Caché PWA actual: `mc48-v71`.
- Comparación de ramas: desarrollo **171 commits ahead / 0 behind** respecto a `main`. No se hizo merge ni se modificó `main`.
- No se realizó prueba visual real en Chrome o Android.

## Pendiente que depende de recursos visuales

- Inventario recursivo de los árboles Git de `main` y de esta rama: **0 imágenes raster (PNG/JPG/JPEG/WEBP/GIF)**. El único SVG encontrado es `icons/icon.svg`, que es un icono y no representa ejercicios.
- Las 33 fichas siguen sin imagen, texto alternativo, instrucciones de ejecución, errores comunes ni notas de seguridad aprobadas.
- No se asignaron imágenes genéricas ni se inventaron instrucciones. Para completar esta parte se necesita localizar recursos visuales existentes aptos o contar con aprobación para producirlos, además de la revisión correspondiente.


## Verificación posterior — 2026-12-26 (commit 7bc58fdb)

- Pruebas Playwright del navegador: **10/10 aprobadas** (workflow run 51935140890, ejecución 49).
- Auditoría de correspondencia de rutinas de 84 días: **aprobada** (workflow run 51935140987, ejecución 140).
- Se corrigió únicamente la expectativa textual del test de respaldo JSON para que coincida con el mensaje actual de copia completa; no se modificó el comportamiento de los respaldos ni los datos del usuario.
- Las 33 fichas de guía siguen sin ilustración asignada en el catálogo. Cuatro JPG están preparados fuera del repositorio, pero aún no se han incorporado al árbol Git ni verificado en la app. No se declaran integrados.
- Sin despliegue, sin cambios en `main`, sin modificaciones de ejercicios ni dosis.
