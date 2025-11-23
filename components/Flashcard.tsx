"use client"

import { useState } from "react"
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion"
import { Card } from "@/lib/db"
import { cn } from "@/lib/utils"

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
        ["#ef4444", "#fca5a5", "#ffffff", "#86efac", "#22c55e"]
    )

    const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (info.offset.x > 100) {
            // Swiped Right (Easy/Good)
            onResult(3) // Good
        } else if (info.offset.x < -100) {
            // Swiped Left (Fail)
            onResult(1) // Again
        }
    }

    return (
        <div className="relative h-[400px] w-full max-w-sm perspective-1000">
            <motion.div
                style={{ x, rotate, opacity }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
                onClick={() => setIsFlipped(!isFlipped)}
            >
                <motion.div
                    className={cn(
                        "h-full w-full rounded-xl border border-border bg-card p-8 shadow-xl flex flex-col items-center justify-center text-center transition-all duration-500 transform-style-3d",
                        isFlipped ? "rotate-y-180" : ""
                    )}
                    style={{ backgroundColor: bg as any }} // Type cast for motion value
                >
                    {/* Front */}
                    <div className="absolute backface-hidden flex flex-col items-center justify-center inset-0 p-8">
                        <h3 className="text-2xl font-bold text-card-foreground">{card.front}</h3>
                        <p className="mt-4 text-sm text-muted-foreground">Tap to flip</p>
                    </div>

                    {/* Back */}
                    <div className="absolute backface-hidden rotate-y-180 flex flex-col items-center justify-center inset-0 p-8 bg-muted rounded-xl">
                        <h3 className="text-2xl font-bold text-card-foreground">{card.back}</h3>
                    </div>
                </motion.div>
            </motion.div>

            {/* Swipe Hints */}
            <div className="absolute top-1/2 left-4 -translate-y-1/2 text-red-500 font-bold opacity-0 transition-opacity duration-200" style={{ opacity: x.get() < -50 ? 1 : 0 }}>
                AGAIN
            </div>
            <div className="absolute top-1/2 right-4 -translate-y-1/2 text-green-500 font-bold opacity-0 transition-opacity duration-200" style={{ opacity: x.get() > 50 ? 1 : 0 }}>
                GOOD
            </div>
        </div>
    )
}
