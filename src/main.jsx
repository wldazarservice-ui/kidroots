import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import SupportSheet from './components/SupportSheet'
import WelcomePremium from './components/WelcomePremium'
import OfflineBanner from './components/OfflineBanner'
import Gift from './components/Gift'
import { AuthProvider } from './auth.jsx'
// Polices hebergees sur notre domaine (RGPD : aucune connexion aux serveurs Google)
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/nunito/900.css'
import '@fontsource/fredoka/500.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import './index.css'
import './pwaInstall' // capture tot de l'evenement d'installation
import ErrorBoundary from './components/ErrorBoundary'
import { installErrorReporting } from './errorReport'
import { applySeason } from './season'

installErrorReporting()
applySeason() // couleurs de Noel du 15/11 au 6/1

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 }}>🌍</div>}>
          <App />
        </Suspense>
      </ErrorBoundary>
      <SupportSheet />
      <WelcomePremium />
      <OfflineBanner />
      <Gift />
    </AuthProvider>
  </React.StrictMode>,
)

// Mode hors-ligne : service worker (uniquement en production pour ne pas gener Vite en dev)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) => console.error('SW registration failed:', e))
  })
}
