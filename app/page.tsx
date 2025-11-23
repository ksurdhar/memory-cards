import { DeckList } from "@/components/DeckList"
import { Header } from "@/components/Header"
import { Box, Container } from "@radix-ui/themes"
import { Layers } from "lucide-react"

export default function Home() {
  return (
    <Box>
      <Header title="Decks" icon={<Layers size={20} />} />
      <Container size="2" px="4" py="4">
        <DeckList />
      </Container>
    </Box>
  )
}
