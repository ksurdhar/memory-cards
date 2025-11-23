"use client"

import { ReactNode, useState, useEffect, createContext, useContext } from "react"
import { Theme } from "@radix-ui/themes"
import { ToastProvider } from "@/components/ui/toast"

type ThemeMode = "light" | "dark"

interface ThemeContextType {
  theme: ThemeMode
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
})

export function useTheme() {
  return useContext(ThemeContext)
}

export function Providers({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem("theme") as ThemeMode | null
    if (stored) {
      setTheme(stored)
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark")
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setTheme(newTheme)
    localStorage.setItem("theme", newTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <Theme
        accentColor="violet"
        grayColor="slate"
        radius="medium"
        scaling="100%"
        appearance={mounted ? theme : "light"}
      >
        <ToastProvider>{children}</ToastProvider>
      </Theme>
    </ThemeContext.Provider>
  )
}
