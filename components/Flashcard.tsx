"use client"

import { useState } from "react"
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion"
import { Card } from "@/lib/db"
import { Box, Flex, Text } from "@radix-ui/themes"

interface FlashcardProps {
  card: Card
  onResult: (grade: number) => void
}

export function Flashcard({ card, onResult }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-30, 30])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0])

  // Background color based on swipe direction
  const bg = useTransform(
    x,
    [-200, -50, 0, 50, 200],
    ["var(--red-5)", "var(--red-3)", "var(--color-background)", "var(--green-3)", "var(--green-5)"]
  )

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      onResult(3) // Good
    } else if (info.offset.x < -100) {
      onResult(1) // Again
    }
  }

  return (
    <Box
      position="relative"
      style={{
        height: 400,
        width: "100%",
        maxWidth: 380,
        perspective: "1000px",
      }}
    >
      <motion.div
        style={{
          x,
          rotate,
          opacity,
          position: "absolute",
          inset: 0,
          cursor: "grab",
        }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={handleDragEnd}
        whileDrag={{ cursor: "grabbing" }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          style={{
            backgroundColor: bg as any,
            height: "100%",
            width: "100%",
            borderRadius: "var(--radius-4)",
            boxShadow: "0 10px 40px -10px rgba(0, 0, 0, 0.2)",
            transformStyle: "preserve-3d",
            transition: "transform 0.5s",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            border: "1px solid var(--gray-a5)",
          }}
        >
          {/* Front */}
          <Flex
            direction="column"
            align="center"
            justify="center"
            p="6"
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
            }}
          >
            <Text size="6" weight="bold" align="center" style={{ lineHeight: 1.4 }}>
              {card.front}
            </Text>
            <Text size="2" color="gray" mt="6">
              Tap to reveal answer
            </Text>
          </Flex>

          {/* Back */}
          <Flex
            direction="column"
            align="center"
            justify="center"
            p="6"
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: "var(--accent-a3)",
              borderRadius: "var(--radius-4)",
            }}
          >
            <Text size="6" weight="bold" align="center" style={{ lineHeight: 1.4 }}>
              {card.back}
            </Text>
          </Flex>
        </motion.div>
      </motion.div>

      {/* Swipe Hints */}
      <Flex
        align="center"
        justify="center"
        style={{
          position: "absolute",
          top: "50%",
          left: -8,
          transform: "translateY(-50%)",
          opacity: 0,
          transition: "opacity 0.2s",
          pointerEvents: "none",
        }}
      >
        <Text weight="bold" size="3" color="red">
          AGAIN
        </Text>
      </Flex>
      <Flex
        align="center"
        justify="center"
        style={{
          position: "absolute",
          top: "50%",
          right: -8,
          transform: "translateY(-50%)",
          opacity: 0,
          transition: "opacity 0.2s",
          pointerEvents: "none",
        }}
      >
        <Text weight="bold" size="3" color="green">
          GOOD
        </Text>
      </Flex>
    </Box>
  )
}
