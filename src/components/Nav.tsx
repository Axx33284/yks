import { NavLink } from 'react-router-dom'
import { useT, type TKey } from '../i18n'
import { useStore } from '../store'
import { useIsDark } from './ui'
import { IconBank, IconHome, IconMistakes, IconMoon, IconSettings, IconStats, IconSun, IconTests } from './Icons'

// Five tabs on phones (HIG › Tab bars); Settings lives in the sidebar and in the Home header there.
const tabs: { to: string; label: TKey; Icon: typeof IconHome; phone?: false }[] = [
  { to: '/', label: 'home', Icon: IconHome },
  { to: '/tests', label: 'tests', Icon: IconTests },
  { to: '/bank', label: 'bank', Icon: IconBank },
  { to: '/mistakes', label: 'mistakes', Icon: IconMistakes },
  { to: '/stats', label: 'stats', Icon: IconStats },
  { to: '/settings', label: 'settings', Icon: IconSettings, phone: false },
]

function useBadge() {
  return useStore((s) => Object.keys(s.wrongs).length)
}

/** Compact width: translucent bottom tab bar (HIG › Tab bars). */
export function TabBar() {
  const t = useT()
  const badge = useBadge()
  return (
    <nav className="material fixed inset-x-0 bottom-0 z-30 border-t border-separator safe-bottom lg:hidden" aria-label="Main">
      <div className="mx-auto flex max-w-2xl">
        {tabs.filter((x) => x.phone !== false).map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `relative flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 pt-1.5 text-[10.5px] font-medium transition-colors duration-200 ${
                isActive ? 'text-tint' : 'text-secondary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="relative">
                  <Icon className="size-[26px]" filled={isActive} />
                  {to === '/mistakes' && badge > 0 && (
                    <span className="absolute -top-1 -end-2.5 min-w-[18px] rounded-full bg-red px-1 text-center text-[11px] font-semibold leading-[18px] text-white">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </span>
                {t(label)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

/** Regular width: sidebar (HIG › Sidebars — a tab bar that adapts to a sidebar). */
export function Sidebar() {
  const t = useT()
  const badge = useBadge()
  const { settings, setSettings } = useStore()
  const isDark = useIsDark()
  return (
    <aside className="material sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-e border-separator px-3 py-5 lg:flex">
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <img src="./icons/icon-192.png" alt="" className="size-9 rounded-[10px]" />
        <div>
          <div className="t-headline leading-tight">{t('appName')}</div>
          <div className="t-cap text-secondary">TYT · AYT</div>
        </div>
      </div>
      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {tabs.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex min-h-9 items-center gap-3 rounded-[10px] px-2.5 text-[15px] transition-colors duration-150 ${
                isActive ? 'bg-tint-fill font-semibold text-tint' : 'text-label hover:bg-fill'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="size-[20px]" filled={isActive} />
                <span className="flex-1">{t(label)}</span>
                {to === '/mistakes' && badge > 0 && (
                  <span className="t-cap rounded-full bg-fill px-2 font-semibold text-secondary">{badge}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-1">
        <button
          onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })}
          className="flex min-h-9 w-full items-center gap-3 rounded-[10px] px-2 text-[15px] text-secondary hover:bg-fill"
        >
          {isDark ? <IconSun className="size-5" /> : <IconMoon className="size-5" />}
          {isDark ? t('light') : t('dark')}
          {settings.theme === 'system' && <span className="t-cap ms-auto">{t('automatic')}</span>}
        </button>
      </div>
    </aside>
  )
}
