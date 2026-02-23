Acta Baloncesto - PWA Package
=============================
Contenido:
- index.html
- manifest.json
- service-worker.js
- icon-192.png
- icon-512.png

Cómo ejecutar (local):
1) Abre una terminal en esta carpeta.
2) Ejecuta: npx http-server
   (o: python -m http.server 8080)
3) Abre en tu navegador: http://localhost:8080/index.html

Exponer con Cloudflare Tunnel (opcional):
1) npx cloudflared tunnel --url http://localhost:8080
2) Usa la URL que devuelva (ej: https://xxxxx.trycloudflare.com/index.html)

Instalar en el móvil:
- Android (Chrome): abrir la URL > menú ⋮ > "Añadir a pantalla de inicio".
- iPhone (Safari): abrir la URL > compartir > "Añadir a pantalla de inicio".

Notas:
- La PWA funciona offline gracias al service worker. Asegúrate de abrir por HTTP/HTTPS, no file:///

