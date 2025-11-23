"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import {
  Container,
  Heading,
  Text,
  Flex,
  Card,
  Button,
  Box,
  IconButton,
  TextField,
  Dialog,
  Badge,
} from "@radix-ui/themes"
import { ArrowLeft, Play, Edit2, Trash2, Plus } from "lucide-react"
import Link from "next/link"

export default function DeckDetailsPage() {
  const params = useParams()
  const id = params.id as string

  const deck = useLiveQuery(() => db.decks.get(id), [id])
  const cards = useLiveQuery(() => db.cards.where("deckId").equals(id).toArray(), [id])

  // Stats
  const totalCards = cards?.length || 0
  const dueCards = cards?.filter((c) => c.due <= new Date() || !c.due).length || 0
  const newCards = cards?.filter((c) => c.state === 0).length || 0
  const learningCards = cards?.filter((c) => c.state === 1 || c.state === 3).length || 0
  const reviewCards = cards?.filter((c) => c.state === 2).length || 0

  // Edit Card State
  const [editingCard, setEditingCard] = useState<{
    id: string
    front: string
    back: string
  } | null>(null)
  const [editFront, setEditFront] = useState("")
  const [editBack, setEditBack] = useState("")

  const handleEditClick = (card: any) => {
    setEditingCard(card)
    setEditFront(card.front)
    setEditBack(card.back)
  }

  const handleSaveEdit = async () => {
    if (!editingCard) return
    await db.cards.update(editingCard.id, {
      front: editFront,
      back: editBack,
    })
    setEditingCard(null)
  }

  const handleDeleteCard = async (cardId: string) => {
    if (confirm("Are you sure you want to delete this card?")) {
      await db.cards.delete(cardId)
    }
  }

  if (!deck)
    return (
      <Container p="4">
        <Text>Loading...</Text>
      </Container>
    )

  return (
    <Container size="1" p="4">
      <Flex align="center" gap="2" mb="4">
        <Link href="/profile">
          <IconButton variant="ghost" color="gray">
            <ArrowLeft size={20} />
          </IconButton>
        </Link>
        <Heading size="4">{deck.name}</Heading>
      </Flex>

      <Flex direction="column" gap="6">
        {/* Stats Overview */}
        <Card size="2">
          <Flex justify="between" align="center" mb="4">
            <Box>
              <Text as="div" size="2" weight="bold" color="gray">
                Total Cards
              </Text>
              <Heading size="6">{totalCards}</Heading>
            </Box>
            <Box>
              <Text as="div" size="2" weight="bold" color="red">
                Due Now
              </Text>
              <Heading size="6" color="red">
                {dueCards}
              </Heading>
            </Box>
          </Flex>
          <Flex gap="4">
            <Box>
              <Text size="1" color="blue">
                New: {newCards}
              </Text>
            </Box>
            <Box>
              <Text size="1" color="orange">
                Learning: {learningCards}
              </Text>
            </Box>
            <Box>
              <Text size="1" color="green">
                Review: {reviewCards}
              </Text>
            </Box>
          </Flex>

          <Link href={`/deck/${id}/study`} style={{ width: "100%" }}>
            <Button mt="4" size="3" style={{ width: "100%" }}>
              <Play size={16} /> Study Now
            </Button>
          </Link>
        </Card>

        {/* Card List */}
        <Box>
          <Flex justify="between" align="center" mb="3">
            <Heading size="3" color="gray">
              Cards
            </Heading>
          </Flex>

          <Flex direction="column" gap="3">
            {cards?.map((card) => (
              <Card key={card.id}>
                <Flex justify="between" align="start" gap="3">
                  <Box style={{ flex: 1 }}>
                    <Text as="div" size="2" weight="bold" mb="1">
                      {card.front}
                    </Text>
                    <Text as="div" size="2" color="gray">
                      {card.back}
                    </Text>
                    <Flex gap="2" mt="2" align="center">
                      <Badge
                        color={
                          card.state === 0
                            ? "blue"
                            : card.state === 1
                              ? "orange"
                              : card.state === 2
                                ? "green"
                                : "red"
                        }
                      >
                        {card.state === 0
                          ? "New"
                          : card.state === 1
                            ? "Learning"
                            : card.state === 2
                              ? "Review"
                              : "Relearning"}
                      </Badge>
                      <Text size="1" color="gray">
                        Reps: {card.reps}
                      </Text>
                      <Text size="1" color="gray">
                        Lapses: {card.lapses}
                      </Text>
                    </Flex>
                  </Box>
                  <Flex direction="column" gap="2">
                    <Dialog.Root
                      open={editingCard?.id === card.id}
                      onOpenChange={(open) => !open && setEditingCard(null)}
                    >
                      <Dialog.Trigger>
                        <IconButton variant="ghost" size="1" onClick={() => handleEditClick(card)}>
                          <Edit2 size={14} />
                        </IconButton>
                      </Dialog.Trigger>
                      <Dialog.Content maxWidth="450px">
                        <Dialog.Title>Edit Card</Dialog.Title>
                        <Flex direction="column" gap="3">
                          <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                              Front
                            </Text>
                            <TextField.Root
                              value={editFront}
                              onChange={(e) => setEditFront(e.target.value)}
                            />
                          </label>
                          <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                              Back
                            </Text>
                            <TextField.Root
                              value={editBack}
                              onChange={(e) => setEditBack(e.target.value)}
                            />
                          </label>
                        </Flex>
                        <Flex gap="3" mt="4" justify="end">
                          <Dialog.Close>
                            <Button variant="soft" color="gray">
                              Cancel
                            </Button>
                          </Dialog.Close>
                          <Dialog.Close>
                            <Button onClick={handleSaveEdit}>Save</Button>
                          </Dialog.Close>
                        </Flex>
                      </Dialog.Content>
                    </Dialog.Root>

                    <IconButton
                      variant="ghost"
                      color="red"
                      size="1"
                      onClick={() => handleDeleteCard(card.id)}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Flex>
        </Box>
      </Flex>
    </Container>
  )
}
