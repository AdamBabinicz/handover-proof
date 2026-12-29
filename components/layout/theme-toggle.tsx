'use client'

import { Moon, Sun, SunMoon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { applyTheme, readThemeFromDocument, type ThemeName } from '@/lib/theme'

export function ThemeToggle({ dictionary }: { dictionary: LocaleDictionary }) {
  const [theme, setTheme] = useState<ThemeName | null>(null)

  useEffect(() => {
    setTheme(readThemeFromDocument())
  }, [])

  function toggleTheme() {
    const next: ThemeName =
      readThemeFromDocument() === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  const label =
    theme === 'dark' ? dictionary.theme.toLight : dictionary.theme.toDark

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex size-11 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {theme === null ? (
        <SunMoon aria-hidden="true" className="size-4" />
      ) : theme === 'dark' ? (
        <Sun aria-hidden="true" className="size-4" />
      ) : (
        <Moon aria-hidden="true" className="size-4" />
      )}
    </button>
  )
}
