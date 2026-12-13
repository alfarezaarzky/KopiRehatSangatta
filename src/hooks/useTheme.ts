import { useCallback, useEffect, useState } from 'react'
import { STORAGE_KEYS } from '../lib/constants'

export type ThemeChoice = 'light' | 'dark'

function initialTheme(): ThemeChoice {
  if (typeof window === 'undefined') return 'dark'
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // localStorage bisa diblokir; pakai preferensi OS
  }
  if (typeof window.matchMedia !== 'function') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Tema terang/gelap: pilihan pengguna menang, tanpa pilihan ikuti OS. */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeChoice>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEYS.theme, next)
      } catch {
        // simpan gagal; tetap pakai pilihan sesi ini
      }
      return next
    })
  }, [])

  return { theme, toggle }
}
