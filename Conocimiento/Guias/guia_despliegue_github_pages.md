# Guía de Despliegue Gratuito en GitHub Pages

Una vez conectadas las llaves en `web/js/config.js` (y probado en local), sigue estos pasos para publicar la web con costo **$0/mes** y HTTPS automático.

## Paso 1: Inicializar Git y subir a GitHub
1. Crea un repositorio en GitHub (puede ser público para usar GitHub Pages gratis).
2. En la raíz del proyecto (`Clase_hermano/`), ejecuta:
   ```bash
   git init
   git add .
   git commit -m "feat: primera version web ITVEC 2027"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```

## Paso 2: Publicar la carpeta `web/` en GitHub Pages
Como el sitio estático vive dentro de `web/`, la forma más limpia con GitHub Pages es usar **GitHub Actions** (incluido gratis):
1. Crea el archivo `.github/workflows/deploy-pages.yml` con el siguiente contenido:
   ```yaml
   name: Deploy ITVEC Web to GitHub Pages
   on:
     push:
       branches: ["main"]
   permissions:
     contents: read
     pages: write
     id-token: write
   jobs:
     deploy:
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/configure-pages@v5
         - uses: actions/upload-pages-artifact@v3
           with:
             path: './web'
         - uses: actions/deploy-pages@v4
           id: deployment
   ```
2. En GitHub ve a **Settings** → **Pages** → **Source** y selecciona **GitHub Actions**.
3. Al hacer `git push`, el sitio quedará publicado en `https://TU_USUARIO.github.io/TU_REPOSITORIO/`.

## Nota sobre Dominio Propio (Opcional)
Si más adelante compran un dominio (ej. `institutovidaencristo.org`), solo deben configurarlo en **Settings → Pages → Custom domain** y apuntar los registros DNS según indique GitHub.
