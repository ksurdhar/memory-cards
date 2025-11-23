"use client"

import { Flex, Heading, Text } from "@radix-ui/themes"
import { ThemeToggle } from "@/components/ThemeToggle"

export function Header() {
  return (
    <Flex justify="between" align="start" mb="6">
      <Flex direction="column" gap="2">
        <Heading size="8" weight="bold" trim="both">
          Memory Cards
        </Heading>
        <Text size="3" color="gray">
          Spaced repetition made simple.
        </Text>
      </Flex>
      <ThemeToggle />
    </Flex>
  )
}
