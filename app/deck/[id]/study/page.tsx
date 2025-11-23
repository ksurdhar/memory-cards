"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { db, Card } from "@/lib/db"
import { calculateReview } from "@/lib/algo"
import { Flashcard } from "@/components/Flashcard"
import { Box, Button, Container, Flex, Heading, IconButton, Text, Badge } from "@radix-ui/themes"
import { ArrowLeft, CheckCircle, Play } from "lucide-react"
import Link from "next/link"
import { v4 as uuidv4 } from "uuid"
import { useToast } from "@/components/ui/toast"

export default function StudyPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { toast } = useToast()

  const deck = useLiveQuery(() => db.decks.get(id), [id])
  const cards = useLiveQuery(() => db.cards.where("deckId").equals(id).toArray(), [id])

  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [sessionCards, setSessionCards] = useState<Card[]>([])
  const [studyMode, setStudyMode] = useState<"due" | "all" | null>(null)

  // Get due cards and all cards
  const dueCards = cards
    ? cards
        .filter((c) => c.due <= new Date() || !c.due)
        .sort((a, b) => a.due.getTime() - b.due.getTime())
    : []
  const allCards = cards ? [...cards].sort((a, b) => a.front.localeCompare(b.front)) : []

  useEffect(() => {
    // Auto-select mode: if there are due cards, study those; otherwise prompt user
    if (cards && studyMode === null) {
      if (dueCards.length > 0) {
        setStudyMode("due")
        setSessionCards(dueCards)
      }
      // If no due cards, don't auto-select - let user choose
    }
  }, [cards, dueCards.length, studyMode])

  const startStudyAll = () => {
    setStudyMode("all")
    setSessionCards(allCards)
    setCurrentCardIndex(0)
  }

  const handleResult = async (grade: number) => {
    const card = sessionCards[currentCardIndex]
    if (!card) return

    let sm2Grade = 3
    if (grade === 1) sm2Grade = 0
    if (grade === 2) sm2Grade = 3
    if (grade === 3) sm2Grade = 4
    if (grade === 4) sm2Grade = 5

    const { state: newState, due } = calculateReview(
      {
        interval: card.scheduledDays,
        repetitions: card.reps,
        easeFactor: card.difficulty || 2.5,
      },
      sm2Grade
    )

    // Determine new state
    let newStateValue = card.state

    if (grade < 3) {
      // Failed
      if (card.state === 2) {
        newStateValue = 3 // Relearning
      } else {
        newStateValue = 1 // Learning
      }
    } else {
      // Passed
      if (card.state === 0) {
        newStateValue = 1 // New -> Learning
      } else if (card.state === 1 || card.state === 3) {
        if (newState.repetitions >= 3) {
          newStateValue = 2 // Graduated to Review
        }
      }
    }

    await db.cards.update(card.id, {
      due,
      scheduledDays: newState.interval,
      reps: newState.repetitions,
      difficulty: newState.easeFactor,
      lastReview: new Date(),
      state: newStateValue,
    })

    await db.reviews.add({
      id: uuidv4(),
      cardId: card.id,
      grade: sm2Grade,
      reviewDate: new Date(),
      state: card.state,
    })

    if (currentCardIndex < sessionCards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1)
    } else {
      toast({
        title: "Session Complete!",
        description: `You've reviewed ${sessionCards.length} cards.`,
        variant: "success",
      })
      router.push("/")
    }
  }

  if (!deck || !cards) {
    return (
      <Flex align="center" justify="center" minHeight="100vh">
        <Text color="gray">Loading...</Text>
      </Flex>
    )
  }

  if (sessionCards.length === 0 && studyMode !== "all") {
    const hasCards = allCards.length > 0
    return (
      <Flex direction="column" align="center" justify="center" minHeight="100vh" gap="4" p="4">
        <Box
          p="6"
          style={{
            background: "var(--green-a3)",
            borderRadius: "var(--radius-4)",
          }}
        >
          <CheckCircle size={48} style={{ color: "var(--green-9)" }} />
        </Box>
        <Heading size="6" align="center">
          All caught up!
        </Heading>
        <Text size="3" color="gray" align="center">
          No cards due for review.
        </Text>
        {hasCards && (
          <Button variant="solid" size="3" mt="2" onClick={startStudyAll}>
            <Play size={16} />
            Study All {allCards.length} Cards
          </Button>
        )}
        <Link href="/">
          <Button variant="soft" size="3" color="gray">
            <ArrowLeft size={16} />
            Back to Decks
          </Button>
        </Link>
      </Flex>
    )
  }

  const currentCard = sessionCards[currentCardIndex]
  const progress = ((currentCardIndex + 1) / sessionCards.length) * 100

  return (
    <Box minHeight="100vh" style={{ background: "var(--gray-a2)" }}>
      {/* Header */}
      <Box
        p="3"
        style={{
          background: "var(--color-background)",
          borderBottom: "1px solid var(--gray-a5)",
        }}
      >
        <Container size="2">
          <Flex align="center" gap="3">
            <Link href="/">
              <IconButton variant="ghost" size="2">
                <ArrowLeft size={18} />
              </IconButton>
            </Link>
            <Box flexGrow="1">
              <Text weight="medium" size="3">
                {deck.name}
              </Text>
            </Box>
            <Badge size="2" variant="soft" color="gray">
              {currentCardIndex + 1} / {sessionCards.length}
            </Badge>
          </Flex>
        </Container>
      </Box>

      {/* Progress Bar */}
      <Box
        style={{
          height: 3,
          background: "var(--gray-a4)",
          overflow: "hidden",
        }}
      >
        <Box
          style={{
            height: "100%",
            width: `${progress}%`,
            background: "var(--accent-9)",
            transition: "width 0.3s ease",
          }}
        />
      </Box>

      {/* Main Content */}
      <Container size="1" px="4">
        <Flex
          direction="column"
          align="center"
          justify="center"
          py="8"
          gap="6"
          style={{ minHeight: "calc(100vh - 100px)" }}
        >
          {currentCard && (
            <>
              <Flashcard key={currentCard.id} card={currentCard} onResult={handleResult} />

              {/* Rating Buttons */}
              <Flex gap="3" width="100%" style={{ maxWidth: 380 }}>
                <Button
                  size="3"
                  variant="soft"
                  color="red"
                  style={{ flex: 1 }}
                  onClick={() => handleResult(1)}
                >
                  Again
                </Button>
                <Button
                  size="3"
                  variant="soft"
                  color="blue"
                  style={{ flex: 1 }}
                  onClick={() => handleResult(3)}
                >
                  Good
                </Button>
                <Button
                  size="3"
                  variant="soft"
                  color="green"
                  style={{ flex: 1 }}
                  onClick={() => handleResult(4)}
                >
                  Easy
                </Button>
              </Flex>

              {/* Help Text */}
              <Text size="1" color="gray" align="center">
                Swipe left for Again, right for Good • Tap to flip
              </Text>
            </>
          )}
        </Flex>
      </Container>
    </Box>
  )
}
