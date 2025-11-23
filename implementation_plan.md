# Memory Cards PWA Implementation Plan

## Goal

Create a mobile-first Progressive Web App (PWA) for spaced repetition learning (Anki-style). The app will run locally in the browser, support offline usage, and feature a chat interface for generating content.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Database**: Local-first (Dexie.js). _Decision: Dexie.js is a mature wrapper for IndexedDB, perfect for local-first apps._
- **AI**: Vercel AI SDK (OpenAI/Anthropic)
- **Deployment**: Vercel

## Features

### 1. Core Architecture (Local-First)

- **Database**: Store Decks, Cards, and Review Logs locally using Dexie.js.
- **Sync**: (Future scope).
- **Offline Support**: Service Workers.

### 2. Deck & Card Management

- **CRUD**: Create, Read, Update, Delete Decks and Cards.
- **Fields**: Front (Question), Back (Answer), Tags, CreatedAt, NextReview, Interval, EaseFactor.

### 3. Study Interface

- **Swipe UI**: Tinder-style or simple horizontal scroll for cards.
- **Review Logic**:
  - Show Front.
  - Tap to flip (Show Back).
  - Rate: "Again" (Fail), "Hard", "Good", "Easy".
- **Algorithm**: FSRS or SM-2.

### 4. Chat Interface

- **Agent**: "Card Creator" agent.
- **Tools**:
  - `create_deck(name, description)`
  - `add_card(deck_id, front, back)`
- **UI**: Chat bubble or dedicated tab.

### 5. PWA & Notifications

- **Manifest**: Installable on home screen.
- **Push Notifications**: Reminders.

## Architecture

### Directory Structure

- `/app`: Next.js App Router pages.
- `/components`: React components.
- `/lib`:
  - `db.ts`: Dexie database definition.
  - `store.ts`: State management.
  - `algo.ts`: Spaced repetition logic.
  - `ai.ts`: Vercel AI SDK setup.

## Profile & Stats

- Replace "Settings" with "Profile".
- Add "Settings" section within Profile.
- Add "Statistics" section within Profile (list decks -> deck stats).

## Deck Management

- Move Study view to `/deck/[id]/study`.
- Create Deck Details view at `/deck/[id]`:
  - List all cards.
  - Edit card definitions.
  - View deck/card stats.
  - Link to Study mode.

## Proposed Changes

### Navigation & Routing

#### [MODIFY] [BottomNav.tsx](file:///Users/kiransurdhar/projects/memory-cards/components/BottomNav.tsx)

- Change "Settings" to "Profile" (User icon).
- Update link to `/profile`.

#### [MOVE] `app/settings/page.tsx` -> `app/profile/page.tsx`

- Implement Profile view with Settings and Stats sections.

#### [MOVE] `app/deck/[id]/page.tsx` -> `app/deck/[id]/study/page.tsx`

- Preserve existing study logic.

#### [NEW] `app/deck/[id]/page.tsx`

- Implement Deck Details view (Stats + Card List + Edit).

#### [MODIFY] [DeckList.tsx](file:///Users/kiransurdhar/projects/memory-cards/components/DeckList.tsx)

- Update "Study" button link.
- Make deck card clickable to go to Deck Details.

### Initial Setup

- [NEW] Initialize Next.js app.
- [NEW] Install dependencies: `dexie`, `dexie-react-hooks`, `ai`, `openai`, `@anthropic-ai/sdk`, `radix-ui`, `framer-motion`.

### Database

- [NEW] `lib/db.ts`: Define Dexie schema (`decks`, `cards`, `reviews`).

### UI Components

- [NEW] `components/ui`: Radix primitives.
- [NEW] `components/DeckList.tsx`
- [NEW] `components/Flashcard.tsx`

### AI Integration

- [NEW] `app/api/chat/route.ts`: API route.
- [NEW] `lib/tools.ts`: AI tools.

## Verification Plan

- **Manual**:
  - Open app.
  - Create deck/cards manually and via chat.
  - Verify data persistence in IndexedDB (DevTools).
  - Test offline mode.
