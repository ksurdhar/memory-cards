import Dexie, { type EntityTable } from 'dexie';

export interface Deck {
    id: string;
    name: string;
    description: string;
    createdAt: Date;
}

export interface Card {
    id: string;
    deckId: string;
    front: string;
    back: string;
    createdAt: Date;

    // Spaced Repetition Fields (FSRS/SM-2 based)
    due: Date;           // Next review date
    stability: number;   // For FSRS (optional, but good to have)
    difficulty: number;  // For FSRS
    elapsedDays: number; // Days since last review
    scheduledDays: number; // Interval
    reps: number;        // Total reviews
    lapses: number;      // Total failures
    state: number;       // 0=New, 1=Learning, 2=Review, 3=Relearning
    lastReview?: Date;
}

export interface ReviewLog {
    id: string;
    cardId: string;
    grade: number; // 1=Again, 2=Hard, 3=Good, 4=Easy
    reviewDate: Date;
    state: number; // State before review
}

const db = new Dexie('MemoryCardsDB') as Dexie & {
    decks: EntityTable<Deck, 'id'>;
    cards: EntityTable<Card, 'id'>;
    reviews: EntityTable<ReviewLog, 'id'>;
};

// Schema definition
db.version(1).stores({
    decks: 'id, createdAt',
    cards: 'id, deckId, due, createdAt', // Indexed fields
    reviews: 'id, cardId, reviewDate'
});

export { db };

import { v4 as uuidv4 } from 'uuid';

// Helper functions
export async function createDeck(name: string, description: string) {
    const id = uuidv4();
    await db.decks.add({
        id,
        name,
        description,
        createdAt: new Date()
    });
    return id;
}

export async function createCard(deckId: string, front: string, back: string) {
    const id = uuidv4();
    await db.cards.add({
        id,
        deckId,
        front,
        back,
        createdAt: new Date(),
        due: new Date(),
        stability: 0,
        difficulty: 0,
        elapsedDays: 0,
        scheduledDays: 0,
        reps: 0,
        lapses: 0,
        state: 0 // New
    });
    return id;
}

export async function getDeck(id: string) {
    return await db.decks.get(id);
}

export async function deleteDeck(id: string) {
    return await db.transaction('rw', db.decks, db.cards, db.reviews, async () => {
        await db.cards.where({ deckId: id }).delete();
        await db.decks.delete(id);
    });
}
