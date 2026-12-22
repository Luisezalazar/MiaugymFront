import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { registerSW } from 'virtual:pwa-register'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import { escucharInstalacion } from './services/instalar'

escucharInstalacion()

registerSW({
  onNeedRefresh() {
    console.log('Nueva versión disponible')
  },
  onOfflineReady() {
    console.log('App lista para usarse offline')
  }
})

// El AuthProvider vive en App.jsx (adentro del idioma, para poder traducir
// el aviso de sesion vencida). Antes habia dos anidados y cada uno verificaba
// el token por su cuenta.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StrictMode>
        <ThemeProvider>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </ThemeProvider>
    </StrictMode>
  </BrowserRouter>
)