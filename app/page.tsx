import { DeckList } from "@/components/DeckList"
import { Header } from "@/components/Header"
import { Box, Container } from "@radix-ui/themes"

export default function Home() {
  return (
    <Box minHeight="100vh" pb="9">
      <Container size="2" px="4" py="6">
        <Header />
        <DeckList />
      </Container>
    </Box>
  )
}
