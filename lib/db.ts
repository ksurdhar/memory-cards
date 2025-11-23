import Dexie, { type EntityTable } from "dexie"

export interface Deck {
  id: string
  name: string
  description: string
  createdAt: Date
}

export interface Card {
  id: string
  deckId: string
  front: string
  back: string
  createdAt: Date

  // Spaced Repetition Fields (FSRS/SM-2 based)
  due: Date // Next review date
  stability: number // For FSRS (optional, but good to have)
  difficulty: number // For FSRS
  elapsedDays: number // Days since last review
  scheduledDays: number // Interval
  reps: number // Total reviews
  lapses: number // Total failures
  state: number // 0=New, 1=Learning, 2=Review, 3=Relearning
  lastReview?: Date
}

export interface ReviewLog {
  id: string
  cardId: string
  grade: number // 1=Again, 2=Hard, 3=Good, 4=Easy
  reviewDate: Date
  state: number // State before review
}

export interface Conversation {
  id: string
  title: string
  createdAt: Date
  updatedAt: Date
}

export interface ChatMessage {
  id: string
  conversationId: string
  role: "user" | "assistant"
  parts: unknown[] // Store the parts array from AI SDK
  createdAt: Date
}

const db = new Dexie("MemoryCardsDB") as Dexie & {
  decks: EntityTable<Deck, "id">
  cards: EntityTable<Card, "id">
  reviews: EntityTable<ReviewLog, "id">
  conversations: EntityTable<Conversation, "id">
  chatMessages: EntityTable<ChatMessage, "id">
}

// Schema definition
db.version(1).stores({
  decks: "id, createdAt",
  cards: "id, deckId, due, createdAt", // Indexed fields
  reviews: "id, cardId, reviewDate",
})

db.version(2).stores({
  decks: "id, createdAt",
  cards: "id, deckId, due, createdAt",
  reviews: "id, cardId, reviewDate",
  conversations: "id, createdAt, updatedAt",
  chatMessages: "id, conversationId, createdAt",
})

export { db }

import { v4 as uuidv4 } from "uuid"

// Helper functions
export async function createDeck(name: string, description: string) {
  const id = uuidv4()
  await db.decks.add({
    id,
    name,
    description,
    createdAt: new Date(),
  })
  return id
}

export async function createCard(deckId: string, front: string, back: string) {
  const id = uuidv4()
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
    state: 0, // New
  })
  return id
}

export async function getDeck(id: string) {
  return await db.decks.get(id)
}

export async function deleteDeck(id: string) {
  return await db.transaction("rw", db.decks, db.cards, db.reviews, async () => {
    await db.cards.where({ deckId: id }).delete()
    await db.decks.delete(id)
  })
}

// List all decks with card counts
export async function listAllDecks() {
  const decks = await db.decks.toArray()
  const decksWithCounts = await Promise.all(
    decks.map(async (deck) => ({
      id: deck.id,
      name: deck.name,
      description: deck.description,
      cardCount: await db.cards.where({ deckId: deck.id }).count(),
      createdAt: deck.createdAt,
    }))
  )
  return decksWithCounts
}

// Get all cards in a deck
export async function getCardsByDeck(deckId: string) {
  const cards = await db.cards.where({ deckId }).toArray()
  return cards.map((card) => ({
    id: card.id,
    front: card.front,
    back: card.back,
    state: card.state, // 0=New, 1=Learning, 2=Review, 3=Relearning
  }))
}

// Find a deck by name (case-insensitive partial match)
export async function findDeckByName(name: string) {
  const decks = await db.decks.toArray()
  const searchLower = name.toLowerCase()
  const matches = decks.filter((deck) => deck.name.toLowerCase().includes(searchLower))
  return matches.map((deck) => ({
    id: deck.id,
    name: deck.name,
    description: deck.description,
  }))
}

// Chat conversation helpers
export async function createConversation(title: string = "New Chat") {
  const id = uuidv4()
  const now = new Date()
  await db.conversations.add({
    id,
    title,
    createdAt: now,
    updatedAt: now,
  })
  return id
}

export async function updateConversationTitle(id: string, title: string) {
  await db.conversations.update(id, { title, updatedAt: new Date() })
}

export async function getConversations() {
  return await db.conversations.orderBy("updatedAt").reverse().toArray()
}

export async function getConversation(id: string) {
  return await db.conversations.get(id)
}

export async function deleteConversation(id: string) {
  await db.transaction("rw", db.conversations, db.chatMessages, async () => {
    await db.chatMessages.where({ conversationId: id }).delete()
    await db.conversations.delete(id)
  })
}

export async function saveMessage(
  conversationId: string,
  role: "user" | "assistant",
  parts: unknown[]
) {
  const id = uuidv4()
  await db.chatMessages.add({
    id,
    conversationId,
    role,
    parts,
    createdAt: new Date(),
  })
  await db.conversations.update(conversationId, { updatedAt: new Date() })
  return id
}

export async function getConversationMessages(conversationId: string) {
  return await db.chatMessages.where({ conversationId }).sortBy("createdAt")
}
