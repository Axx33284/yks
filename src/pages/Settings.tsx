import { useEffect, useRef, useState } from 'react'
import { IconMoon, IconSun } from '../components/Icons'
import { Group, PageHeader, Segmented } from '../components/ui'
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
      v: 2,
      settings: s.settings,
      attempts: s.attempts,
      pins: s.pins,
      bookmarks: s.bookmarks,
      wrongs: s.wrongs,
      activity: s.activity,
      days: s.days,
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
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
    <>
      <PageHeader title={t('settings')} />
      <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        <div>
          <Group header={t('appearance')} footer={t('appearanceHint')}>
            <div className="grid grid-cols-3 gap-3 p-4">
              {(['system', 'light', 'dark'] as const).map((th) => (
                <button
                  key={th}
                  onClick={() => setSettings({ theme: th })}
                  aria-pressed={settings.theme === th}
                  className="group/th flex flex-col items-center gap-2"
                >
                  <ThemePreview kind={th} selected={settings.theme === th} />
                  <span className={`t-foot ${settings.theme === th ? 'font-semibold text-tint' : 'text-secondary'}`}>
                    {th === 'system' ? t('automatic') : t(th)}
                  </span>
                </button>
              ))}
            </div>
          </Group>

          <Group header={t('language')}>
            <div className="p-3">
              <Segmented
                label={t('language')}
                value={settings.lang}
                onChange={(v) => setSettings({ lang: v })}
                options={LANGS.map((l) => ({ value: l.code, label: l.label }))}
              />
            </div>
          </Group>

          <Group header={t('goal')}>
            <label className="row">
              <span className="flex-1">{t('dailyGoal')}</span>
              <select
                value={settings.dailyGoal}
                onChange={(e) => setSettings({ dailyGoal: Number(e.target.value) })}
                className="tabular rounded-[8px] bg-fill px-2 py-1.5 text-tint outline-none"
              >
                {[20, 40, 60, 80, 100, 150, 200].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="row">
              <span className="flex-1">{t('examDate')}</span>
              <input
                type="date"
                value={settings.examDate}
                onChange={(e) => e.target.value && setSettings({ examDate: e.target.value })}
                className="rounded-[8px] bg-fill px-2 py-1.5 text-tint outline-none"
              />
            </label>
          </Group>
        </div>

        <div>
          <Group header={t('installApp')} footer={t('installDesc')}>
            {installEvt ? (
              <button onClick={() => installEvt.prompt()} className="row text-tint">
                {t('install')}
              </button>
            ) : (
              <div className="row text-secondary">{t('appName')}</div>
            )}
          </Group>

          <Group header={t('backup')} footer={msg || t('backupDesc')}>
            <button onClick={doExport} className="row text-tint">
              {t('export')}
            </button>
            <button onClick={() => fileRef.current?.click()} className="row text-tint">
              {t('import')}
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
          </Group>

          <Group>
            <button onClick={() => confirm(t('resetConfirm')) && resetAll()} className="row text-red-text">
              {t('reset')}
            </button>
          </Group>

          <Group header={t('about')} footer={t('copyright')}>
            <p className="t-sub p-4 text-secondary">{t('aboutText')}</p>
          </Group>
        </div>
      </div>
    </>
  )
}

/** Mini window preview like iOS / macOS Appearance settings. */
function ThemePreview({ kind, selected }: { kind: 'system' | 'light' | 'dark'; selected: boolean }) {
  const light = (
    <div className="flex h-full flex-col gap-1 bg-[#f2f2f7] p-1.5">
      <div className="h-2 w-2/3 rounded-sm bg-black/80" />
      <div className="flex-1 rounded-[4px] bg-white" />
    </div>
  )
  const dark = (
    <div className="flex h-full flex-col gap-1 bg-black p-1.5">
      <div className="h-2 w-2/3 rounded-sm bg-white/85" />
      <div className="flex-1 rounded-[4px] bg-[#1c1c1e]" />
    </div>
  )
  return (
    <span
      className={`relative block aspect-[4/3] w-full overflow-hidden rounded-[10px] ring-offset-2 ring-offset-[var(--surface)] transition-shadow ${
        selected ? 'ring-[3px] ring-tint' : 'ring-1 ring-separator'
      }`}
    >
      {kind === 'light' && light}
      {kind === 'dark' && dark}
      {kind === 'system' && (
        <span className="grid h-full grid-cols-2">
          <span className="overflow-hidden">{light}</span>
          <span className="overflow-hidden">{dark}</span>
        </span>
      )}
      <span className="absolute bottom-1 end-1 grid size-5 place-items-center rounded-full bg-white/80 text-black/70">
        {kind === 'dark' ? <IconMoon className="size-3" /> : <IconSun className="size-3" />}
      </span>
    </span>
  )
}
