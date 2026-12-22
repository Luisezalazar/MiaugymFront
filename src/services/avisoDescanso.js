/*
  Aviso de fin de descanso.

  - Con la app a la vista: vibra (Android) o suena un pitido (iPhone, que no
    deja vibrar desde una web), y la pantalla muestra "¡A la próxima serie!".
  - Con la app de fondo o la pantalla apagada: notificación del sistema, que
    también vibra. Necesita permiso; se pide al elegir un tiempo de descanso,
    porque el navegador solo deja pedirlo después de un toque.

  Límite de la web: si el teléfono congela la página (pasa a los pocos
  minutos con la pantalla apagada), el aviso puede llegar tarde. La app de
  Android nativa lo resuelve programando la notificación en el sistema.
*/

export const pedirPermisoNotificaciones = () => {
    if (!('Notification' in window) || Notification.permission !== 'default') return
    Notification.requestPermission().catch(() => { /* el usuario dijo que no */ })
}

const pitido = (audio) => {
    try {
        const ctx = audio?.current
        if (!ctx) return
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.2, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
        osc.connect(gain).connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.6)
    } catch { /* sin audio: no pasa nada */ }
}

const notificar = async ({ titulo, texto }) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return false
    const opciones = {
        body: texto,
        icon: '/icon-192.png',
        badge: '/logo192.png',
        tag: 'miaugym-descanso',
        renotify: true,
        vibrate: [300, 100, 300],
    }
    try {
        // En Android las notificaciones de una web tienen que salir del service worker.
        const reg = await navigator.serviceWorker?.getRegistration()
        if (reg) { await reg.showNotification(titulo, opciones); return true }
        new Notification(titulo, opciones)
        return true
    } catch {
        return false
    }
}

export const avisarFinDeDescanso = ({ audio, titulo, texto }) => {
    if ('vibrate' in navigator) navigator.vibrate([300, 100, 300])
    else pitido(audio)
    if (document.visibilityState !== 'visible') notificar({ titulo, texto })
}
