# Memory Cards PWA Walkthrough

## Overview

Memory Cards is a local-first Progressive Web App (PWA) for spaced repetition learning. It features a slick mobile-first UI, offline support, and an AI-powered chat assistant to help create decks and cards.

## Features Implemented

### 1. Core Architecture (Local-First)

- **Database**: Dexie.js (IndexedDB wrapper) stores all data locally in the browser.
- **Offline Support**: Works without internet (after initial load).

### 2. Deck & Card Management

- **Create Decks**: Create custom decks via the UI or Chat.
- **Study Mode**: Swipeable flashcards with "Again", "Good", "Easy" ratings.
- **Spaced Repetition**: Implements SM-2 algorithm to schedule reviews.

### 3. AI Chat Assistant

- **Provider Agnostic**: Switch between OpenAI (GPT-4o) and Anthropic (Claude 3.5 Sonnet).
- **Tools**: The AI can create decks and add cards directly to your local database.
- **UI**: Floating chat interface accessible from anywhere.

### 4. PWA Features

- **Installable**: Manifest.json included for "Add to Home Screen".
- **Mobile Optimized**: Responsive layout and touch-friendly controls.

## Verification Steps

### 1. Creating a Deck

1. Open the app.
2. Click "New Deck" or use the Chat Assistant.
3. Enter a name (e.g., "Japanese Vocab").
4. The deck appears in the list.

### 2. Adding Cards

1. Open the Chat Assistant.
2. Type: "Create a deck called Japanese Basics and add 3 cards for 'Hello', 'Thank you', and 'Goodbye'".
3. The AI will create the deck and add the cards.
4. Verify the cards appear in the database (or by studying the deck).

### 3. Studying

1. Click "Study" on a deck.
2. See the front of the card.
3. Tap to flip.
4. Swipe right (Good) or left (Again), or use the buttons.
5. Verify the next review date is updated.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **UI**: Radix UI + Framer Motion
- **Database**: Dexie.js
- **AI**: Vercel AI SDK
