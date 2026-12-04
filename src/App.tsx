import { useEffect, useRef } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Sidebar, TabBar } from './components/Nav'
import { useStore } from './store'
import Home from './pages/Home'
import Tests from './pages/Tests'
import ExamDetail from './pages/ExamDetail'
import Player from './pages/Player'
import Result from './pages/Result'
import Mistakes from './pages/Mistakes'
import Stats from './pages/Stats'
import SettingsPage from './pages/Settings'
import NetCalc from './pages/NetCalc'
import Bank from './pages/Bank'
import Builder from './pages/Builder'

function useApplySettings() {
  const { lang, theme } = useStore((s) => s.settings)
  const first = useRef(true)
  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  useEffect(() => {
    const html = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = (animate: boolean) => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      if (animate && dark !== html.classList.contains('dark')) {
        // cross-fade colors only during the switch
        html.classList.add('theme-anim')
        window.setTimeout(() => html.classList.remove('theme-anim'), 380)
      }
      html.classList.toggle('dark', dark)
      document
        .querySelectorAll('meta[name="theme-color"]')
        .forEach((m) => m.setAttribute('content', dark ? '#000000' : '#f2f2f7'))
    }
    apply(!first.current)
    first.current = false
    const onChange = () => apply(true)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])
}

function Shell() {
  const { pathname } = useLocation()
  const fullscreen = pathname.startsWith('/play/')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (fullscreen)
    return (
      <Routes>
        <Route path="/play/:attemptId" element={<Player />} />
      </Routes>
    )

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 safe-top">
        <div key={pathname} className="anim-page mx-auto max-w-2xl px-4 pb-32 pt-4 lg:max-w-5xl lg:px-10 lg:pb-16 lg:pt-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tests" element={<Tests />} />
            <Route path="/exam/:id" element={<ExamDetail />} />
            <Route path="/result/:attemptId" element={<Result />} />
            <Route path="/mistakes" element={<Mistakes />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/calc" element={<NetCalc />} />
            <Route path="/bank" element={<Bank />} />
            <Route path="/build" element={<Builder />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </main>
      <TabBar />
    </div>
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
