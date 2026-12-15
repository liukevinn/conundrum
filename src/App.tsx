import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { sfx } from './audio/sfx'
import { DevMenu } from './components/DevMenu'
import { Header } from './components/Header'
import { ShakeProvider } from './components/Shake'
import { getPuzzle } from './data/puzzles'
import { isPlayable } from './engine/types'
import { NavCtx, type Route } from './nav'
import { Friends } from './screens/Friends'
import { Home } from './screens/Home'
import { Profile } from './screens/Profile'
import { Puzzle } from './screens/Puzzle'
import { Reveal } from './screens/Reveal'
import { Summary } from './screens/Summary'
import { resultKey, useStore } from './state/store'

const TABS: { name: 'home' | 'profile' | 'friends'; label: string; icon: string }[] = [
  { name: 'home', label: 'TODAY', icon: '🧩' },
  { name: 'profile', label: 'MIND', icon: '🃏' },
  { name: 'friends', label: 'FRIENDS', icon: '👥' },
]

const routeKey = (r: Route) => JSON.stringify(r)

function Screen({ route }: { route: Route }) {
  const results = useStore((s) => s.results)
  switch (route.name) {
    case 'home':
      return <Home />
    case 'puzzle':
    case 'reveal': {
      const pz = getPuzzle(route.day, route.index)
      if (!pz || !isPlayable(pz)) return <Home />
      const done = !!results[resultKey(route.day, route.index)]
      // The Puzzle screen stays mounted through lock-in and hands off to the animated reveal itself.
      if (route.name === 'puzzle') return <Puzzle key={routeKey(route)} pz={pz} />
      return done ? <Reveal pz={pz} fresh={route.fresh} /> : <Puzzle pz={pz} />
    }
    case 'summary':
      return <Summary day={route.day} />
    case 'profile':
      return <Profile />
    case 'friends':
      return <Friends />
  }
}

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [dev, setDev] = useState(false)
  const reduce = useReducedMotion()
  const go = useCallback((r: Route) => {
    setRoute(r)
    window.scrollTo({ top: 0 })
  }, [])
  const showTabs = route.name === 'home' || route.name === 'profile' || route.name === 'friends'

  return (
    <NavCtx.Provider value={go}>
      <div className="dither min-h-screen">
        <ShakeProvider>
          <div className="mx-auto w-full max-w-[420px] px-4 pb-28 min-h-screen">
            <Header onDevMenu={() => setDev(true)} onLogo={() => go({ name: 'home' })} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.main
                key={route.name === 'reveal' ? `reveal-${route.day}-${route.index}` : routeKey(route)}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24, clipPath: 'inset(0 0 0 100%)' }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, clipPath: 'inset(0 0 0 0%)' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24, clipPath: 'inset(0 100% 0 0)' }}
                transition={{ duration: 0.18, ease: [0.5, 0, 0.5, 1] }}
              >
                <Screen route={route} />
              </motion.main>
            </AnimatePresence>
          </div>
        </ShakeProvider>

        {showTabs && (
          <nav className="fixed bottom-0 inset-x-0 z-30 bg-night/95 border-t-4 border-brick">
            <div className="mx-auto max-w-[420px] grid grid-cols-3 pb-[env(safe-area-inset-bottom)]">
              {TABS.map((t) => (
                <button
                  key={t.name}
                  onClick={() => {
                    sfx.blip(t.name === 'home' ? 0 : t.name === 'profile' ? 2 : 4)
                    go({ name: t.name })
                  }}
                  className={`py-3 flex flex-col items-center gap-1 ${route.name === t.name ? 'text-torch' : 'text-parchment/60'}`}
                >
                  <span className="text-lg leading-none">{t.icon}</span>
                  <span className="font-pixel text-[8px]">{t.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}

        <AnimatePresence>{dev && <DevMenu onClose={() => setDev(false)} />}</AnimatePresence>
      </div>
    </NavCtx.Provider>
  )
}
