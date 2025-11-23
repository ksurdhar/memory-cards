"use client"

import { IconButton } from "@radix-ui/themes"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/Providers"

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <IconButton
      variant="ghost"
      size="2"
      onClick={toggleTheme}
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </IconButton>
  )
}
