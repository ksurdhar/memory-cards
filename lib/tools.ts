import { z } from "zod";
import { createDeck, createCard } from "@/lib/db";

export const tools = {
    createDeck: {
        description: "Create a new deck of flashcards",
        parameters: z.object({
            name: z.string().describe("The name of the deck"),
            description: z.string().describe("A description of what the deck contains"),
        }),
        execute: async ({ name, description }: { name: string; description: string }) => {
            const id = await createDeck(name, description);
            return { id, name, message: `Deck '${name}' created successfully.` };
        },
    },
    addCard: {
        description: "Add a flashcard to a deck",
        parameters: z.object({
            deckId: z.string().describe("The ID of the deck to add the card to"),
            front: z.string().describe("The question or front side of the card"),
            back: z.string().describe("The answer or back side of the card"),
        }),
        execute: async ({ deckId, front, back }: { deckId: string; front: string; back: string }) => {
            const id = await createCard(deckId, front, back);
            return { id, message: "Card added successfully." };
        },
    },
};
