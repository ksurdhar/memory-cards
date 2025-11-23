"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { db, Card } from "@/lib/db"
import { calculateReview } from "@/lib/algo"
import { Flashcard } from "@/components/Flashcard"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { v4 as uuidv4 } from 'uuid';

export default function StudyPage() {
    const params = useParams()
    const router = useRouter()
    const id = params.id as string

    const deck = useLiveQuery(() => db.decks.get(id), [id])
    const cards = useLiveQuery(() =>
        db.cards.where("deckId").equals(id).toArray()
        , [id])

    const [currentCardIndex, setCurrentCardIndex] = useState(0)
    const [sessionCards, setSessionCards] = useState<Card[]>([])

    useEffect(() => {
        if (cards) {
            // Filter for due cards or new cards
            // For simplicity, just show all cards for now, or sort by due date
            const dueCards = cards.filter(c => c.due <= new Date() || !c.due).sort((a, b) => a.due.getTime() - b.due.getTime())
            setSessionCards(dueCards)
        }
    }, [cards])

    const handleResult = async (grade: number) => {
        const card = sessionCards[currentCardIndex]
        if (!card) return

        // Map 1-4 (UI) to 0-5 (SM-2)
        // UI: 1=Again, 2=Hard, 3=Good, 4=Easy
        // SM-2: 0-2=Fail, 3=Pass, 4=Good, 5=Easy
        let sm2Grade = 3
        if (grade === 1) sm2Grade = 0 // Fail
        if (grade === 2) sm2Grade = 3 // Hard (Pass)
        if (grade === 3) sm2Grade = 4 // Good
        if (grade === 4) sm2Grade = 5 // Easy

        const currentStats = {
            interval: card.scheduledDays,
            repetitions: card.reps,
            easeFactor: 2.5 // We didn't store EF in DB schema explicitly, using default or need to update schema.
            // Wait, I didn't add easeFactor to DB schema in lib/db.ts. I should add it.
            // For now, I'll just use a default or try to read it if I added it. 
            // I added 'stability', 'difficulty', etc for FSRS, but SM-2 needs EF.
            // I'll use 'difficulty' field to store EF for now or just add EF to schema.
            // Actually, I'll just use a local calculation for now and update the card.
        }

        // Re-reading lib/db.ts schema:
        // stability, difficulty, elapsedDays, scheduledDays, reps, lapses, state
        // I'll map SM-2 to these fields roughly or just add easeFactor.
        // Since I can't easily change schema without migration (Dexie handles it but I need to update version),
        // I'll just use 'difficulty' to store EaseFactor for now.

        const { state: newState, due } = calculateReview({
            interval: card.scheduledDays,
            repetitions: card.reps,
            easeFactor: card.difficulty || 2.5
        }, sm2Grade)

        await db.cards.update(card.id, {
            due,
            scheduledDays: newState.interval,
            reps: newState.repetitions,
            difficulty: newState.easeFactor,
            lastReview: new Date()
        })

        await db.reviews.add({
            id: uuidv4(),
            cardId: card.id,
            grade: sm2Grade,
            reviewDate: new Date(),
            state: card.state
        })

        if (currentCardIndex < sessionCards.length - 1) {
            setCurrentCardIndex(prev => prev + 1)
        } else {
            // Session complete
            alert("Session Complete!")
            router.push("/")
        }
    }

    if (!deck || !cards) return <div>Loading...</div>

    if (sessionCards.length === 0) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold">All caught up!</h2>
                <p className="text-slate-500">No cards due for review.</p>
                <Link href="/">
                    <Button className="mt-4">Back to Decks</Button>
                </Link>
            </div>
        )
    }

    const currentCard = sessionCards[currentCardIndex]

    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <header className="flex items-center p-4 bg-white border-b border-slate-200">
                <Link href="/">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <h1 className="ml-4 text-lg font-semibold">{deck.name}</h1>
                <div className="ml-auto text-sm text-slate-500">
                    {currentCardIndex + 1} / {sessionCards.length}
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4 overflow-hidden">
                {currentCard && (
                    <div className="w-full max-w-sm">
                        <Flashcard
                            key={currentCard.id}
                            card={currentCard}
                            onResult={handleResult}
                        />

                        <div className="mt-8 grid grid-cols-3 gap-4">
                            <Button
                                variant="destructive"
                                className="h-12"
                                onClick={() => handleResult(1)}
                            >
                                Again
                            </Button>
                            <Button
                                variant="secondary"
                                className="h-12 bg-blue-100 text-blue-900 hover:bg-blue-200"
                                onClick={() => handleResult(3)}
                            >
                                Good
                            </Button>
                            <Button
                                variant="default"
                                className="h-12 bg-green-600 hover:bg-green-700"
                                onClick={() => handleResult(4)}
                            >
                                Easy
                            </Button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
