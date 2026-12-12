# Landing de RutaHoy

Este repositorio publica el sitio comercial estático de `rutahoy.com`. La aplicación para clientes se aloja por separado en `app.rutahoy.com`.

## Video promocional

Los archivos que usa el hero están en [`rutahoy/`](rutahoy/):

| Pantalla | Video | Portada | Tamaño |
| --- | --- | --- | --- |
| Escritorio y tablet | `rutahoy.mp4` | `rutahoy.webp` | 1440 × 810 (16:9) |
| Celular (hasta 680 px) | `rutahoy-movil.mp4` | `rutahoy-movil.webp` | 864 × 1080 (4:5) |

Para reemplazar la animación, exportá los nuevos archivos con estos mismos nombres y proporciones, y sustituí los cuatro archivos de `rutahoy/`. Conservá los MP4 sin audio y optimizados para web. Si cambia lo que muestra el video, actualizá también la descripción accesible `#videoDescription` y el texto de la portada en [`index.html`](index.html). No publiques el ZIP, los archivos de edición ni los originales de alta resolución.

`index.html` muestra una portada WebP mediante `<picture>` y elige su variante con una media query. Un único elemento `<video>` recibe por JavaScript la ruta MP4 correspondiente al ancho actual; no hay dos videos en el HTML. La carga del MP4 empieza cuando el hero entra en pantalla. Se pausa al salir o al ocultar la pestaña, y se reanuda al volver salvo si la persona lo pausó. Con movimiento reducido o ahorro de datos, queda la portada hasta que la persona presiona reproducir.

Las capturas estáticas de las secciones de producto están en [`assets/`](assets/) y se cargan de forma diferida. El sitio no necesita instalación ni proceso de compilación.
