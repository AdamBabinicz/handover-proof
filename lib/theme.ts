export const THEME_COOKIE = 'handoverproof-theme'

export type ThemeName = 'light' | 'dark'

/** Server-side: map the stored cookie to the class applied to <html>. */
export function themeClassFromCookie(
  value: string | undefined,
): ThemeName | undefined {
  return value === 'dark' || value === 'light' ? value : undefined
}

/** Client-side: the theme currently painted, including the system default. */
export function readThemeFromDocument(): ThemeName {
  const root = document.documentElement
  if (root.classList.contains('dark')) return 'dark'
  if (root.classList.contains('light')) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function applyTheme(theme: ThemeName): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.classList.toggle('light', theme === 'light')
  // Persisted for the server so the next page load paints the right theme immediately.
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`
}
