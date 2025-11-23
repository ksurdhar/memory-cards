"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db, createDeck, deleteDeck, createCard } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, Play, FilePlus } from "lucide-react"
import Link from "next/link"

export function DeckList() {
    const decks = useLiveQuery(() => db.decks.toArray())
    const [newDeckName, setNewDeckName] = useState("")
    const [isCreateDeckOpen, setIsCreateDeckOpen] = useState(false)

    // Add Card State
    const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
    const [cardFront, setCardFront] = useState("")
    const [cardBack, setCardBack] = useState("")
    const [isAddCardOpen, setIsAddCardOpen] = useState(false)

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

    if (!decks) return <div>Loading...</div>

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">My Decks</h2>
                <Dialog open={isCreateDeckOpen} onOpenChange={setIsCreateDeckOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> New Deck
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Deck</DialogTitle>
                            <DialogDescription>
                                Give your deck a name to get started.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                            <Input
                                placeholder="Deck Name (e.g., Japanese Vocab)"
                                value={newDeckName}
                                onChange={(e) => setNewDeckName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleCreateDeck()
                                }}
                            />
                        </div>
                        <DialogFooter>
                            <Button onClick={handleCreateDeck}>Create Deck</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Add Card Dialog */}
            <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Card</DialogTitle>
                        <DialogDescription>
                            Create a new flashcard for your deck.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Front</label>
                            <Input
                                placeholder="Question or Term"
                                value={cardFront}
                                onChange={(e) => setCardFront(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Back</label>
                            <Input
                                placeholder="Answer or Definition"
                                value={cardBack}
                                onChange={(e) => setCardBack(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddCard()
                                }}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleAddCard}>Add Card</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {decks.length === 0 ? (
                <div className="flex h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-muted-foreground/25 bg-muted/50 text-muted-foreground">
                    <p>No decks yet. Create one to start learning!</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {decks.map((deck) => (
                        <div
                            key={deck.id}
                            className="group relative flex flex-col justify-between rounded-lg border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md"
                        >
                            <div>
                                <h3 className="font-semibold text-lg text-card-foreground">{deck.name}</h3>
                                <p className="text-sm text-muted-foreground">
                                    Created {deck.createdAt.toLocaleDateString()}
                                </p>
                            </div>
                            <div className="mt-4 flex items-center gap-2">
                                <Link href={`/deck/${deck.id}`} className="flex-1">
                                    <Button className="w-full" variant="default">
                                        <Play className="mr-2 h-4 w-4" /> Study
                                    </Button>
                                </Link>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => openAddCardDialog(deck.id)}
                                    title="Add Card"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-destructive"
                                    onClick={() => deleteDeck(deck.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
