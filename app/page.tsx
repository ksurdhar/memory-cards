"use client"

import { useState } from "react"
import { DeckList } from "@/components/DeckList"
import { Header } from "@/components/Header"
import { NavigationDrawer } from "@/components/NavigationDrawer"
import { Box, Container } from "@radix-ui/themes"
import { Layers } from "lucide-react"

export default function Home() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  return (
    <Box>
      <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <Header title="Decks" icon={<Layers size={20} />} onMenuClick={() => setIsDrawerOpen(true)} />
      <Container size="2" px="4" py="4">
        <DeckList />
      </Container>
    </Box>
  )
}
