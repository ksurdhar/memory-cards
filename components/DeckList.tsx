"use client"

import { useState, useEffect } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db, createDeck, deleteDeck, createCard } from "@/lib/db"
import {
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Grid,
  Heading,
  IconButton,
  Text,
  TextField,
} from "@radix-ui/themes"
import { Plus, Trash2, Play } from "lucide-react"
import Link from "next/link"

export function DeckList() {
  const decks = useLiveQuery(() => db.decks.toArray())
  const cardCounts = useLiveQuery(async () => {
    const decks = await db.decks.toArray()
    const counts: Record<string, number> = {}
    for (const deck of decks) {
      counts[deck.id] = await db.cards.where({ deckId: deck.id }).count()
    }
    return counts
  }, [])
  const [newDeckName, setNewDeckName] = useState("")
  const [isCreateDeckOpen, setIsCreateDeckOpen] = useState(false)

  // Add Card State
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [cardFront, setCardFront] = useState("")
  const [cardBack, setCardBack] = useState("")
  const [isAddCardOpen, setIsAddCardOpen] = useState(false)

  // Seed Data
  useEffect(() => {
    const seedData = async () => {
      const count = await db.decks.count()
      if (count === 0) {
        const deckId = await createDeck("Japanese Basics", "Essential vocabulary for beginners")
        const cards = [
          { front: "こんにちは (Konnichiwa)", back: "Hello" },
          { front: "ありがとう (Arigatou)", back: "Thank you" },
          { front: "さようなら (Sayounara)", back: "Goodbye" },
          { front: "はい (Hai)", back: "Yes" },
          { front: "いいえ (Iie)", back: "No" },
          { front: "猫 (Neko)", back: "Cat" },
          { front: "犬 (Inu)", back: "Dog" },
          { front: "水 (Mizu)", back: "Water" },
          { front: "食べる (Taberu)", back: "To eat" },
          { front: "本 (Hon)", back: "Book" },
        ]
        for (const card of cards) {
          await createCard(deckId, card.front, card.back)
        }
      }
    }
    seedData()
  }, [])

  const handleCreateDeck = async () => {
    if (!newDeckName.trim()) return
    await createDeck(newDeckName, "")
    setNewDeckName("")
    setIsCreateDeckOpen(false)
  }

  const handleAddCard = async () => {
    if (!selectedDeckId || !cardFront.trim() || !cardBack.trim()) return
    await createCard(selectedDeckId, cardFront, cardBack)
    setCardFront("")
    setCardBack("")
    setIsAddCardOpen(false)
    setSelectedDeckId(null)
  }

  const openAddCardDialog = (deckId: string) => {
    setSelectedDeckId(deckId)
    setIsAddCardOpen(true)
  }

  if (!decks) {
    return (
      <Flex align="center" justify="center" py="9">
        <Text color="gray">Loading...</Text>
      </Flex>
    )
  }

  return (
    <Flex direction="column" gap="4">
      {/* Header with Create Button */}
      <Flex align="center" justify="between">
        <Heading size="5" weight="medium">
          My Decks
        </Heading>
        <Dialog.Root open={isCreateDeckOpen} onOpenChange={setIsCreateDeckOpen}>
          <Dialog.Trigger>
            <Button size="2" variant="solid">
              <Plus size={16} />
              New Deck
            </Button>
          </Dialog.Trigger>
          <Dialog.Content maxWidth="400px">
            <Dialog.Title>Create New Deck</Dialog.Title>
            <Dialog.Description size="2" color="gray" mb="4">
              Give your deck a name to get started.
            </Dialog.Description>
            <TextField.Root
              placeholder="Deck Name (e.g., Japanese Vocab)"
              value={newDeckName}
              onChange={(e) => setNewDeckName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateDeck()
              }}
              size="3"
            />
            <Flex gap="3" mt="4" justify="end">
              <Dialog.Close>
                <Button variant="soft" color="gray">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button onClick={handleCreateDeck}>Create Deck</Button>
            </Flex>
          </Dialog.Content>
        </Dialog.Root>
      </Flex>

      {/* Add Card Dialog */}
      <Dialog.Root open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
        <Dialog.Content maxWidth="450px">
          <Dialog.Title>Add New Card</Dialog.Title>
          <Dialog.Description size="2" color="gray" mb="4">
            Create a new flashcard for your deck.
          </Dialog.Description>
          <Flex direction="column" gap="4">
            <Box>
              <Text as="label" size="2" weight="medium" mb="1">
                Front
              </Text>
              <TextField.Root
                placeholder="Question or Term"
                value={cardFront}
                onChange={(e) => setCardFront(e.target.value)}
                size="3"
                mt="1"
              />
            </Box>
            <Box>
              <Text as="label" size="2" weight="medium" mb="1">
                Back
              </Text>
              <TextField.Root
                placeholder="Answer or Definition"
                value={cardBack}
                onChange={(e) => setCardBack(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddCard()
                }}
                size="3"
                mt="1"
              />
            </Box>
          </Flex>
          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button variant="soft" color="gray">
                Cancel
              </Button>
            </Dialog.Close>
            <Button onClick={handleAddCard}>Add Card</Button>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>

      {/* Empty State */}
      {decks.length === 0 ? (
        <Card size="3">
          <Flex direction="column" align="center" justify="center" py="9" gap="2">
            <Text size="3" color="gray" align="center">
              No decks yet. Create one to start learning!
            </Text>
            <Button variant="soft" mt="2" onClick={() => setIsCreateDeckOpen(true)}>
              <Plus size={16} />
              Create your first deck
            </Button>
          </Flex>
        </Card>
      ) : (
        /* Deck Grid */
        <Grid columns={{ initial: "1", sm: "2" }} gap="4">
          {decks.map((deck) => (
            <Card key={deck.id} size="3">
              <Flex direction="column" gap="3">
                <Box>
                  <Heading size="4" mb="1">
                    {deck.name}
                  </Heading>
                  <Flex gap="2" align="center">
                    <Text size="2" color="gray">
                      {cardCounts?.[deck.id] ?? 0} cards
                    </Text>
                    <Text size="2" color="gray">
                      •
                    </Text>
                    <Text size="2" color="gray">
                      Created {deck.createdAt.toLocaleDateString()}
                    </Text>
                  </Flex>
                </Box>
                <Flex gap="2" mt="2" align="center">
                  <Box flexGrow="1">
                    <Link href={`/deck/${deck.id}`} style={{ width: "100%", display: "block" }}>
                      <Button variant="solid" size="2" style={{ width: "100%" }}>
                        <Play size={16} />
                        Study
                      </Button>
                    </Link>
                  </Box>
                  <IconButton
                    variant="soft"
                    color="gray"
                    size="2"
                    onClick={() => openAddCardDialog(deck.id)}
                    title="Add Card"
                  >
                    <Plus size={16} />
                  </IconButton>
                  <IconButton
                    variant="ghost"
                    color="red"
                    size="2"
                    onClick={() => deleteDeck(deck.id)}
                    title="Delete Deck"
                  >
                    <Trash2 size={16} />
                  </IconButton>
                </Flex>
              </Flex>
            </Card>
          ))}
        </Grid>
      )}
    </Flex>
  )
}
