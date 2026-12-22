import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['apple-touch-icon.png'],
    // El manifest es public/manifest.json. Con false el plugin no agrega otro
    // encima (publicaba uno roto, llamado "front" y con fondo blanco).
    manifest: false,
    workbox: {
      // Tocar la notificacion de fin de descanso vuelve a la app.
      importScripts: ['notificaciones-sw.js'],
      /*
        Lecturas de la API en cache: con el telefono sin senal la rutina
        sigue abriendose con lo ultimo que se vio, en vez de una pantalla
        vacia. Las escrituras NO se cachean: van por la cola de outbox.js,
        que da aviso en pantalla de lo que falta subir.
      */
      runtimeCaching: [
        {
          urlPattern: ({ url, request }) =>
            request.method === 'GET' && /\/api\/(routine|exercise|session)\//.test(url.pathname),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'miaugym-api',
            // Si no hay red en 5s se sirve el cache en vez de dejar girando.
            networkTimeoutSeconds: 5,
            expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 14 },
            cacheableResponse: { statuses: [200] },
          },
        },
      ],
    },
  })],
})
