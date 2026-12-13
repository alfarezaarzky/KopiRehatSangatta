import { useEffect, useState } from 'react'
import { CoffeeIcon } from './icons'
import { CAFE, STORAGE_KEYS } from '../lib/constants'

function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  try {
    return sessionStorage.getItem(STORAGE_KEYS.intro) !== '1'
  } catch {
    return true
  }
}

function markIntroSeen(): void {
  try {
    sessionStorage.setItem(STORAGE_KEYS.intro, '1')
  } catch {
    // Abaikan bila sessionStorage tidak tersedia
  }
}

export function IntroSplash() {
  const [phase, setPhase] = useState<'enter' | 'exit' | 'done'>(() =>
    shouldPlayIntro() ? 'enter' : 'done',
  )

  useEffect(() => {
    if (phase !== 'enter') return
    const exitTimer = window.setTimeout(() => {
      markIntroSeen()
      setPhase('exit')
      window.setTimeout(() => setPhase('done'), 420)
    }, 1050)
    return () => {
      window.clearTimeout(exitTimer)
    }
  }, [phase])

  if (phase === 'done') return null

  function handleSkip() {
    markIntroSeen()
    setPhase('exit')
    window.setTimeout(() => setPhase('done'), 420)
  }

  return (
    <div
      className={phase === 'exit' ? 'intro-splash intro-splash--exit' : 'intro-splash'}
      role="presentation"
      aria-hidden={phase === 'exit'}
    >
      <div className="intro-splash__inner">
        <div className="intro-splash__top">
          <span className="intro-splash__eyebrow">KEDAI KOPI &middot; SANGATTA</span>
          <button type="button" className="intro-splash__skip" onClick={handleSkip}>
            Lewati
          </button>
        </div>

        <div className="intro-splash__center">
          <span className="intro-splash__logo" aria-hidden="true">
            <CoffeeIcon width={40} height={40} />
          </span>
          <span className="intro-splash__title">{CAFE.name}</span>
          <span className="intro-splash__subtitle">
            Rehat sejenak, secangkir kopi.
          </span>
        </div>

        <div className="intro-splash__rule" aria-hidden="true" />
      </div>
    </div>
  )
}
