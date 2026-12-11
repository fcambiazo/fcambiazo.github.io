# Página de artista · Fedor Cambiazo

Sitio estático (HTML + CSS, sin dependencias) listo para GitHub Pages.

## Archivos
- `index.html`: contenido (inicio, obra, sobre mí, contacto). Los textos marcados `SUPUESTO` son de ejemplo.
- `styles.css`: estilos.
- `img/`: aquí van las imágenes de las obras.

## Publicar en GitHub Pages
1. Crear el repositorio `fcambiazo.github.io` (público) en GitHub.
2. Subir estos archivos a la rama `main`.
3. En el repositorio: Settings → Pages → Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
4. La página queda en https://fcambiazo.github.io en uno o dos minutos.

## Más adelante: dominio propio
1. Comprar el dominio (ej. `fedorcambiazo.com`).
2. En Settings → Pages → Custom domain, escribir el dominio (GitHub crea un archivo `CNAME`).
3. En el proveedor del dominio, crear registros DNS:
   - `A` para `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` para `www` → `fcambiazo.github.io`
4. Activar "Enforce HTTPS" cuando esté disponible.
