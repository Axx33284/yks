import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import TabBar from './components/TabBar'
import { useStore } from './store'
import Home from './pages/Home'
import Tests from './pages/Tests'
import ExamDetail from './pages/ExamDetail'
import Player from './pages/Player'
import Result from './pages/Result'
import Mistakes from './pages/Mistakes'
import Stats from './pages/Stats'
import SettingsPage from './pages/Settings'

function useApplySettings() {
  const { lang, theme } = useStore((s) => s.settings)
  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

function Shell() {
  const { pathname } = useLocation()
  const fullscreen = pathname.startsWith('/play/')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <main className={`mx-auto max-w-xl ${fullscreen ? '' : 'px-4 pb-28 pt-4 safe-top'}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tests" element={<Tests />} />
          <Route path="/exam/:id" element={<ExamDetail />} />
          <Route path="/play/:attemptId" element={<Player />} />
          <Route path="/result/:attemptId" element={<Result />} />
          <Route path="/mistakes" element={<Mistakes />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!fullscreen && <TabBar />}
    </>
  )
}

export default function App() {
  useApplySettings()
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
