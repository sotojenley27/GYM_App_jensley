# Gym Jensley · v1.0.0

Bitácora PWA de entrenamiento, estática, sin frameworks ni backend. El perfil y las sesiones pertenecen al navegador que los crea. No se sincronizan entre teléfonos ni se suben a GitHub. El código y las referencias originales de la rutina son públicos si se publica el repositorio público; las referencias originales están ocultas por defecto y pueden eliminarse en `routine.js` antes de compartir.

## Archivos
- `index.html`: estructura, vistas y diálogo de guía.
- `styles.css`: tema, diseño responsive y componentes.
- `routine.js`: ejercicios, series, rangos, referencias y versión.
- `storage.js`: datos locales, validación y exportación.
- `guides.js`: fichas, dibujos esquemáticos y búsquedas externas de video (no videos incorporados ni revisados).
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
