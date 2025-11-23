"use client"

import { Flex, Text, Box, IconButton } from "@radix-ui/themes"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Menu } from "lucide-react"
import { ReactNode } from "react"

interface HeaderProps {
  title?: string
  icon?: ReactNode
  onMenuClick?: () => void
}

export function Header({ title = "Decks", icon, onMenuClick }: HeaderProps) {
  return (
    <Box
      p="3"
      style={{
        background: "var(--color-background)",
        borderBottom: "1px solid var(--gray-a5)",
      }}
    >
      <Flex justify="between" align="center">
        <Flex align="center" gap="2">
          {onMenuClick && (
            <IconButton variant="ghost" size="2" onClick={onMenuClick}>
              <Menu size={20} />
            </IconButton>
          )}
          {icon}
          <Text weight="medium" size="4">
            {title}
          </Text>
        </Flex>
        <ThemeToggle />
      </Flex>
    </Box>
  )
}
