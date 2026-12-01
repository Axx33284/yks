import { useEffect, useRef, useState } from 'react'
import { LANGS, useT } from '../i18n'
import { useStore } from '../store'

type InstallEvent = Event & { prompt: () => Promise<void> }

export default function SettingsPage() {
  const t = useT()
  const { settings, setSettings, importState, resetAll } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null)

  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault()
      setInstallEvt(e as InstallEvent)
    }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])

  const doExport = () => {
    const s = useStore.getState()
    const data = {
      app: 'yks-hazirlik',
      v: 1,
      settings: s.settings,
      attempts: s.attempts,
      pins: s.pins,
      bookmarks: s.bookmarks,
      wrongs: s.wrongs,
      activity: s.activity,
    }
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `yks-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const doImport = async (f: File) => {
    try {
      const j = JSON.parse(await f.text())
      if (j.app !== 'yks-hazirlik') throw new Error('bad')
      importState(j)
      setMsg(t('imported'))
    } catch {
      setMsg(t('importFail'))
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t('settings')}</h1>

      <Section title={t('language')}>
        <div className="grid grid-cols-3 gap-2">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setSettings({ lang: l.code })}
              className={`btn ${settings.lang === l.code ? 'btn-primary' : 'btn-ghost'}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t('theme')}>
        <div className="grid grid-cols-3 gap-2">
          {(['dark', 'light', 'system'] as const).map((th) => (
            <button
              key={th}
              onClick={() => setSettings({ theme: th })}
              className={`btn ${settings.theme === th ? 'btn-primary' : 'btn-ghost'}`}
            >
              {t(th)}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t('examDate')}>
        <input
          type="date"
          value={settings.examDate}
          onChange={(e) => e.target.value && setSettings({ examDate: e.target.value })}
          className="w-full rounded-xl border border-line bg-card2 px-3 py-3"
        />
      </Section>

      <Section title={t('installApp')}>
        <p className="text-sm text-muted">{t('installDesc')}</p>
        {installEvt && (
          <button onClick={() => installEvt.prompt()} className="btn btn-accent mt-3 w-full">
            {t('install')}
          </button>
        )}
      </Section>

      <Section title={t('backup')}>
        <p className="text-sm text-muted">{t('backupDesc')}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={doExport} className="btn btn-ghost">
            {t('export')}
          </button>
          <button onClick={() => fileRef.current?.click()} className="btn btn-ghost">
            {t('import')}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
        />
        {msg && <p className="mt-2 text-sm text-primary">{msg}</p>}
        <button
          onClick={() => confirm(t('resetConfirm')) && resetAll()}
          className="btn mt-3 w-full bg-bad/10 text-sm text-bad"
        >
          {t('reset')}
        </button>
      </Section>

      <Section title={t('about')}>
        <p className="text-sm text-muted">{t('aboutText')}</p>
        <p className="mt-2 text-xs text-muted">{t('copyright')}</p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}
