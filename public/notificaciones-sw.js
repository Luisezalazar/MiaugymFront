/*
  Se suma al service worker de la PWA (workbox.importScripts en vite.config).
  Tocar la notificación de "descanso terminado" vuelve a la app abierta.
*/
self.addEventListener('notificationclick', (event) => {
    event.notification.close()
    event.waitUntil((async () => {
        const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        if (ventanas.length > 0) return ventanas[0].focus()
        return self.clients.openWindow('/')
    })())
})
