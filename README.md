# JAYU Dashboard

Dashboard PWA estilo JAYU Capital Labs (obsidiana/lila) con tus activos de un vistazo:
oro **MGC1! / GC1!**, mini Nasdaq **NQ1!**, mini S&P 500 **ES1!**, **Spain35** y **DAX40**,
próxima noticia macro con los activos que más reaccionarían, lectura breve y calendario semanal con filtros.
Solo análisis macro, sin órdenes de trading.

## Instalar en iPhone
1. Abre la URL de GitHub Pages en **Safari**.
2. Toca **Compartir**.
3. Toca **Añadir a pantalla de inicio** y confirma **Añadir**.
4. Ábrelo desde el icono JAYU; pulsa **Notificaciones** y acepta el permiso si quieres avisos locales.

## Instalar en PC (Chrome/Edge)
1. Abre la URL de GitHub Pages.
2. Pulsa el botón **Instalar** del dashboard o el icono de instalar de la barra de direcciones.
3. Confirma **Instalar**. Queda como app/marcador en escritorio e inicio.

## Activar GitHub Pages (si no está activo)
1. En el repo: **Settings → Pages**.
2. En *Build and deployment*: Source **Deploy from a branch**.
3. Branch **main**, carpeta **/(root)** y **Save**.
4. Espera 1-2 minutos: la URL será `https://jayu123-lab.github.io/jayu-dashboard/`.

## Datos y actualización
- Precios gratuitos sin claves: Yahoo Finance chart API — futuros GC/MGC/NQ/ES; Spain35/DAX40 con índice IBEX/DAX de referencia etiquetado, porque su futuro no tiene feed gratuito.
- Calendario gratuito sin clave: faireconomy/ForexFactory semanal (impacto medio/alto).
- GitHub Actions (`.github/workflows/update-data.yml`) regenera `data.json` cada 15 minutos en laborables aunque cierres la app; el alojamiento en Pages está 24/7.
- Con la app abierta, la PWA vuelve a leer datos cada 5 minutos y guarda caché offline básica.

## Notificaciones: límite real
La PWA pide permiso y avisa localmente cuando detecta datos renovados con la app abierta o en segundo plano donde el navegador lo permita.
**Push con la app totalmente cerrada en iPhone no es posible solo con GitHub Pages**: requiere un servidor push con claves VAPID y guardar suscripciones. Para avisos cerrados, usa los avisos de Muse por chat antes/después de cada noticia.
