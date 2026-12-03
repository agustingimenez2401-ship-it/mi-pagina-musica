# Réplica del panel `/admin` · Cloudflare Pages

Este proyecto reproduce la experiencia de acceso y edición de la página de referencia. En `/admin/` aparece “Mi acceso”; tras iniciar sesión, se abre la página musical con los botones de administración y el editor. La portada pública está en `/`.

Incluye perfil, insignia animada, paletas y efectos, foto/logo y encuadre, fondo y firma, pantalla de entrada, tema fijado y recortes, playlist, sección destacada, dedicatorias, reacciones, modo cine y moderación de comentarios. La lista trae los 25 títulos de la página.

## Videos con letra

Desde el botón “Crear video para tu estado”, elegí una canción con audio guardado o cargá un archivo MP3, M4A o WAV de hasta 8 MB. Podés escuchar el audio dentro del editor, cargar letras sincronizadas `.LRC` o marcar cada línea con el cursor mientras suena la canción. El creador añade una portada, animaciones, fondo y formato, y descarga un MP4 de 12, 20, 30 o 60 segundos, a 60 fps cuando el dispositivo lo admite (30 fps como alternativa).

Los reproductores de YouTube y Spotify no entregan el audio al editor para incorporarlo a un archivo MP4. Para crear un video con sonido, hace falta cargar un archivo de audio propio o usar una canción a la que ya se le haya guardado su audio en la página.

## Archivos

- `public/`: página pública, pantalla `/admin/`, estilos y scripts.
- `functions/`: inicio de sesión, lectura/guardado, comentarios, reacciones y dedicatorias.
- `wrangler.toml`: configuración de Pages.

## Publicar en Cloudflare (Worker `mi-pagina-musica`)

Este proyecto se publica como **Worker con archivos estáticos**, no como Pages.

1. `wrangler.toml` define el Worker (`src/index.js`), la carpeta `public/` como archivos estáticos y el KV enlazado como `music_data`. Confirmá que el `id` del KV es el que el Worker usa hoy.
2. `ADMIN_PASSWORD` y `COOKIE_SECRET` deben estar como **secretos** en Cloudflare (Settings → Variables and Secrets). No se escriben en ningún archivo.
3. Publicá con `npx wrangler deploy` o conectando el repositorio de GitHub a los Workers Builds.
4. Abrí `tudominio.com/admin/`.

La clave no está escrita en los archivos públicos. KV hace que las personalizaciones, comentarios y aportes se compartan entre visitantes. Sin el KV enlazado (`music_data`), la página abre con los datos iniciales, pero no sincroniza cambios.

Los audios propios aceptan hasta 8 MB. Las imágenes se guardan en KV.
