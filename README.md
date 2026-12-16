# Gym Jensley · v1.3.0

Bitácora PWA de entrenamiento, estática, sin frameworks ni backend. El perfil y las sesiones pertenecen al navegador que los crea. No se sincronizan entre teléfonos ni se suben a GitHub. El código y las referencias originales de la rutina son públicos si se publica el repositorio público; las referencias originales están ocultas por defecto y pueden eliminarse en `routine.js` antes de compartir.

## Archivos
- `index.html`: estructura, vistas y diálogo de guía.
- `styles.css`: tema, diseño responsive y componentes.
- `routine.js`: ejercicios, series, rangos, referencias y versión.
- `storage.js`: datos locales, validación y exportación.
- `guides.js`: fichas, dibujos esquemáticos y búsquedas externas de video (no videos incorporados ni revisados).
- `timer.js`: cuenta regresiva, preferencias de descanso y aviso al finalizar.
- `editor.js`: editor de plantillas personales, sin modificar el historial.
- `app.js`: interfaz, sesiones, historial y ajustes.
- `manifest.webmanifest`: identidad e instalación PWA.
- `sw.js`: caché para abrir sin internet tras la primera carga exitosa.
- `icons/`: iconos de instalación.

## Probar desde el PC
No se requiere Visual Studio ni instalar dependencias. Publica los archivos en GitHub Pages y abre el enlace. Si ya tienes Python, puedes probar localmente con `python -m http.server 8000`. En Ajustes escribe tu nombre, peso y objetivo.

## Publicar en GitHub Pages
Crea un repositorio público (p. ej. gym-jensley). Descomprime el ZIP y arrastra todos los archivos y la carpeta `icons` a Add file > Upload files. Confirma con Commit changes. No subas el ZIP ni la carpeta contenedora. Settings > Pages > Deploy from a branch > main > /(root) > Save. Abre la URL publicada desde Safari y usa Compartir > Añadir a pantalla de inicio > Abrir como app web. Comparte esa misma URL con tus amigos.

## Actualizar
Edita, prueba, commit y push. Actualiza CONFIG.version en routine.js y VERSION en sw.js. El service worker instala cada versión completa en una caché independiente y la activa al cerrar todas las ventanas de la app; al reabrir se usa la nueva versión. Conserva la URL y STORE_KEY, y migra el esquema al cambiarlo. No incluyas respaldos JSON/CSV en Git. Los datos locales pueden borrarse si se elimina el almacenamiento del navegador; exporta respaldos periódicamente. No hay autenticación ni separación entre personas que comparten el mismo perfil de navegador. Importa un respaldo para trasladar datos entre dispositivos.

## Guías
Los esquemas de dos posiciones son orientativos, no demostraciones clínicas ni reproducciones de una máquina exacta. El botón de video abre resultados de búsqueda en YouTube y necesita internet. Para incluir videos reproducibles dentro del diálogo, añade archivos propios o autorizados y un reproductor en guides.js; evita descargar contenido ajeno sin licencia.

## Cronómetro personalizable (v1.3.0)
Escribe los minutos (0–99) y segundos (0–59) de descanso y toca ▶. La duración mínima es un segundo. La última duración válida se guarda automáticamente y se usa al marcar una serie; puedes desactivar el inicio automático o el sonido en Ajustes. El contador flotante permite pausar, reanudar, añadir 15 segundos o cerrar. Utiliza una hora de finalización real, no un contador de intervalos, para calcular el tiempo restante al regresar a la app. La configuración y el descanso activo se guardan en una clave local distinta a la de las sesiones. El aviso sonoro requiere que el navegador permita audio; en iOS no se garantiza que suene con la pantalla bloqueada o en segundo plano. No es una alarma del sistema.

Para actualizar desde v1.0, sube el contenido de este ZIP al mismo repositorio y rama. Conserva la dirección y los datos originales. No borres la app ni sus datos. Si sigue apareciendo v1.0, abre la app con internet, cierra todas sus ventanas y vuelve a abrirla después de que el service worker haya descargado la nueva versión. Exporta un respaldo antes de actualizar.

## Editor personal (v1.2.0)
Desde Rutina > Editar, selecciona el día que quieres modificar. Puedes renombrar, añadir o eliminar ejercicios, cambiar las series y el rango de repeticiones, y desactivar la guía de cada ejercicio. En Ajustes puedes ocultar todas las guías. Los ejercicios nuevos tienen la guía desactivada inicialmente; si la activas, se ofrece una búsqueda externa por su nombre cuando no existe un dibujo original. Los cambios se guardan al pulsar Guardar rutina; cerrar el editor descarta el borrador. Cada plan y día tiene su plantilla independiente (`customRoutines`). Restaurar original afecta solo a la plantilla del día, no al historial.

Las sesiones son instantáneas: una sesión vacía del día se actualiza inmediatamente, pero si ya contiene pesos, repeticiones, series marcadas, notas o está guardada, se conserva íntegra y se aplica la nueva rutina a la siguiente sesión nueva. Para cambiar de ejercicio por otro movimiento distinto, elimínalo y añade uno nuevo: así no se reutilizan las cargas del movimiento anterior. Renombrarlo conserva su identificador para recuperar cargas. Los respaldos anteriores se migran agregando identificadores y metadatos, sin cambiar pesos ni repeticiones. Los respaldos nuevos incluyen las rutinas personales. El cronómetro mantiene su propia clave local.

Actualización desde v1.0 o v1.1: exporta un respaldo, sube TODOS los archivos descomprimidos (incluidos `editor.js` y `timer.js`) al mismo repositorio GitHub Pages, conserva la URL y cierra/reabre la app con internet. No borres su almacenamiento. El aviso de descanso en iPhone puede no sonar con la pantalla bloqueada; no es una alarma nativa.

## Cambios v1.3.0
Duración libre de descanso en minutos y segundos, sin cambiar las claves de almacenamiento ni el esquema de sesiones. La duración editada se aplica al siguiente inicio, no al contador que ya está en marcha.
