import { useState } from 'react'
import { Group, PageHeader, Segmented } from '../components/ui'
import { sectionName, useT } from '../i18n'
import { net } from '../scoring'
import { useStore } from '../store'

const LAYOUT = {
  TYT: [
    { code: 'TUR', max: 40 },
    { code: 'SOS', max: 20 },
    { code: 'TEM', max: 40 },
    { code: 'FEN', max: 20 },
  ],
  AYT: [
    { code: 'TDE-SB1', max: 40 },
    { code: 'SB2', max: 40 },
    { code: 'MAT', max: 40 },
    { code: 'FEN', max: 40 },
  ],
}

export default function NetCalc() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const [type, setType] = useState<'TYT' | 'AYT'>('TYT')
  const [vals, setVals] = useState<Record<string, { c: number; w: number }>>({})

  const rows = LAYOUT[type]
  const key = (code: string) => `${type}-${code}`
  const get = (code: string) => vals[key(code)] ?? { c: 0, w: 0 }
  const set = (code: string, max: number, field: 'c' | 'w', raw: string) => {
    const cur = get(code)
    const n = Math.max(0, Math.min(max, Number(raw.replace(/\D/g, '')) || 0))
    const next = { ...cur, [field]: n }
    // correct + wrong can't exceed the section size
    if (next.c + next.w > max) next[field === 'c' ? 'w' : 'c'] = max - n
    setVals((v) => ({ ...v, [key(code)]: next }))
  }
  const total = rows.reduce((s, r) => s + net(get(r.code).c, get(r.code).w), 0)

  return (
    <>
      <PageHeader back title={t('netCalc')} subtitle={t('netCalcDesc')} />
      <div className="mb-5 max-w-md">
        <Segmented value={type} onChange={setType} options={[{ value: 'TYT', label: 'TYT' }, { value: 'AYT', label: 'AYT' }]} />
      </div>

      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Group footer={t('netRule')}>
          <div className="row t-cap !min-h-9 font-semibold text-secondary">
            <span className="flex-1" />
            <span className="w-16 text-center">{t('correct')}</span>
            <span className="w-16 text-center">{t('wrong')}</span>
            <span className="w-14 text-center">{t('net')}</span>
          </div>
          {rows.map((r) => {
            const v = get(r.code)
            return (
              <div key={key(r.code)} className="row">
                <span className="min-w-0 flex-1">
                  {sectionName(r.code, r.code, lang)}
                  <span className="t-foot block text-secondary">
                    {r.max} {t('questions')} · {t('blank')} {r.max - v.c - v.w}
                  </span>
                </span>
                <NumberField value={v.c} onChange={(s) => set(r.code, r.max, 'c', s)} label={t('correct')} />
                <NumberField value={v.w} onChange={(s) => set(r.code, r.max, 'w', s)} label={t('wrong')} />
                <span className="tabular w-14 text-center font-semibold">{net(v.c, v.w)}</span>
              </div>
            )
          })}
        </Group>
        <div className="group mb-7 self-start p-6 text-center lg:sticky lg:top-10">
          <div className="t-foot text-secondary">
            {type} · {t('totalNet')}
          </div>
          <div className="t-large tabular !text-[56px] !leading-[64px] text-tint">{Math.round(total * 100) / 100}</div>
          <button onClick={() => setVals((v) => Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith(type))))} className="btn btn-gray mt-3">
            {t('clear')}
          </button>
        </div>
      </div>
    </>
  )
}

function NumberField({ value, onChange, label }: { value: number; onChange: (v: string) => void; label: string }) {
  return (
    <input
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={label}
      value={value || ''}
      placeholder="0"
      onChange={(e) => onChange(e.target.value)}
      onFocus={(e) => e.target.select()}
      className="tabular h-10 w-16 rounded-[10px] bg-fill text-center text-[17px] outline-none transition-shadow placeholder:text-tertiary focus:ring-2 focus:ring-tint"
    />
  )
}
