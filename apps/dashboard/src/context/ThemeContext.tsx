import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: 'light',
  toggle: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('brookie-brew_theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('brookie-brew_theme', theme)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme(t => t === 'light' ? 'dark' : 'light') }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)

export function getChartPalette(theme: Theme) {
  const dark = theme === 'dark'
  return {
    primary:     dark ? '#c8a97e' : '#000000',
    secondary:   dark ? '#4a3e34' : '#e1dcd6',
    axisText:    dark ? '#7a7068' : '#8c8480',
    tooltipBg:   dark ? '#1e1a16' : '#000000',
    tooltipText: dark ? '#f0e8df' : '#f9f4ee',
    legendText:  dark ? '#7a7068' : '#8c8480',
  }
}
