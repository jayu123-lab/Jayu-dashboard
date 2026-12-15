# JAYU Dashboard

Dashboard PWA estilo JAYU Capital Labs (obsidiana/lila), instalable en iPhone y PC:
medidor de **miedo y codicia cripto**, tus activos de un vistazo, próxima noticia macro
con los activos que más reaccionarían, lectura breve y calendario semanal con filtros.
Los botones **Instalar / Notificaciones / Actualizar** van en una barra fija inferior,
siempre alcanzable con el pulgar. Solo análisis macro, sin órdenes de trading.

**Activos por defecto:** MGC1!, GC1!, XAUUSD, XAGUSD, NQ1!, ES1!, NASDAQ100, Spain35,
DAX40, BTCUSD, XRPUSD, SOLUSD, EURUSD y DXY.

## Cambiar y agregar activos cuando quieras
1. Toca **✎ Editar activos** encima de tus tarjetas.
2. **Añadir** desde el catálogo (metales, índices/futuros, cripto, forex y otros:
   44 activos con datos gratuitos), **Quitar** los que no quieras y reordena con **↑ ↓**.
3. Tu selección se guarda en ese dispositivo (localStorage), sin tocar código.
   Si un símbolo no está en el catálogo de datos, la tarjeta lo dice claramente.

## Instalar en iPhone
1. Abre la URL de GitHub Pages en **Safari**.
2. Toca **Compartir → Añadir a pantalla de inicio** y confirma **Añadir**.
3. Ábrelo desde el icono JAYU y pulsa **🔔 Notificaciones** en la barra inferior.

## Instalar en PC (Chrome/Edge)
1. Abre la URL de GitHub Pages.
2. Pulsa **⬇ Instalar** en la barra inferior o el icono de instalar de la barra de direcciones.

## Datos y actualización
- Precios gratuitos sin claves: Yahoo Finance chart API. Spain35/DAX40 usan índice
  IBEX/DAX de referencia y XAUUSD/XAGUSD referencia del futuro GC/SI, etiquetado en
  cada tarjeta, porque el spot/futuro exacto no tiene feed gratuito.
- Miedo/codicia: **alternative.me Fear & Greed Index (cripto)**, sin clave. Mide el
  sentimiento del mercado cripto, no el de bolsa. Si la fuente falla, se muestra «sin dato».
- Calendario gratuito sin clave: faireconomy/ForexFactory semanal (impacto medio/alto).
- GitHub Actions (`.github/workflows/update-data.yml`) regenera `data.json` con todo el
  catálogo cada 15 minutos en laborables aunque cierres la app; Pages aloja 24/7.
- Con la app abierta, la PWA vuelve a leer datos cada 5 minutos y guarda caché offline.

## Notificaciones: límite real
La PWA pide permiso y avisa localmente cuando detecta datos renovados con la app abierta
o en segundo plano donde el navegador lo permita. **Push con la app totalmente cerrada en
iPhone no es posible solo con GitHub Pages**: requiere servidor push VAPID y suscripciones.
Para avisos con la app cerrada, usa los avisos de Muse por chat.
