import { NavLink } from 'react-router-dom'
import { useT, type TKey } from '../i18n'
import { useStore } from '../store'
import { IconHome, IconMistakes, IconSettings, IconStats, IconTests } from './Icons'

const tabs: { to: string; label: TKey; Icon: typeof IconHome }[] = [
  { to: '/', label: 'home', Icon: IconHome },
  { to: '/tests', label: 'tests', Icon: IconTests },
  { to: '/mistakes', label: 'mistakes', Icon: IconMistakes },
  { to: '/stats', label: 'stats', Icon: IconStats },
  { to: '/settings', label: 'settings', Icon: IconSettings },
]

export default function TabBar() {
  const t = useT()
  const wrongCount = useStore((s) => Object.keys(s.wrongs).length)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-xl">
        {tabs.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-muted'
              }`
            }
          >
            <Icon className="size-6" />
            {t(label)}
            {to === '/mistakes' && wrongCount > 0 && (
              <span className="absolute top-1.5 ms-5 min-w-4 rounded-full bg-bad px-1 text-[10px] leading-4 text-white">
                {wrongCount > 99 ? '99+' : wrongCount}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
