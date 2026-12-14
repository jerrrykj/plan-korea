import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import i18n from './i18n'
import './index.css'
import App from './App.tsx'
import { languageForMode } from './config/modeFeatures'
import { watchPhotoCleanup } from './features/memories/photoCleanup'
import { useSettingsStore } from './store/settingsStore'

// Start in the saved mode's language so a Local user never sees an English flash on reload.
const savedMode = useSettingsStore.getState().mode
if (savedMode) void i18n.changeLanguage(languageForMode(savedMode))

watchPhotoCleanup()

// Pretendard (Korean + Latin UI font), self-hosted in subsets: the browser downloads only the parts a page
// uses. The single-file portable build skips it and uses the system font, to stay small and work offline.
if (import.meta.env.MODE !== 'portable') void import('pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
