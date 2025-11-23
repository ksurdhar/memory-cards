"use client"

import { useState } from "react"
import { Text, Flex, Button, Box, Heading } from "@radix-ui/themes"
import { Play, BookOpen } from "lucide-react"
import Link from "next/link"
import { Header } from "@/components/Header"
import { NavigationDrawer } from "@/components/NavigationDrawer"

export default function StudyPage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  return (
    <Box>
      <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <Header
        title="Study"
        icon={<BookOpen size={20} />}
        onMenuClick={() => setIsDrawerOpen(true)}
      />

      <Flex
        direction="column"
        align="center"
        justify="center"
        p="4"
        style={{ minHeight: "calc(100vh - 120px)" }}
      >
        <Flex direction="column" gap="2" align="center">
          <Heading size="5">All Caught Up!</Heading>
          <Text color="gray" align="center">
            You have no cards due for review right now.
          </Text>
          <Link href="/">
            <Button mt="4" size="3">
              <Play size={16} />
              Review Ahead
            </Button>
          </Link>
        </Flex>
      </Flex>
    </Box>
  )
}
