"use client"

import { Flex, Text, Box } from "@radix-ui/themes"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Layers } from "lucide-react"
import { ReactNode } from "react"

export function Header({ title = "Decks", icon }: { title?: string; icon?: ReactNode }) {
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
