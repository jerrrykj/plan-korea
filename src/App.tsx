// Temporary placeholder screen. The real app shell (Home + 4 tabs) comes in Step 2.
import { Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

function Placeholder() {
  const { t } = useTranslation()
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-white p-6 text-center">
      <h1 className="text-3xl font-bold text-slate-900">{t('app.name')}</h1>
      <p className="text-slate-500">{t('app.tagline')}</p>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<Placeholder />} />
    </Routes>
  )
}
