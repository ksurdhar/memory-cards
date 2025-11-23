import { openai } from "@ai-sdk/openai"
import { anthropic } from "@ai-sdk/anthropic"
import { streamText, tool, convertToModelMessages } from "ai"
import { z } from "zod"

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, provider } = await req.json()

  const model =
    provider === "anthropic" ? anthropic("claude-3-5-sonnet-20240620") : openai("gpt-4o")

  const systemPrompt = `You are a friendly assistant for a flashcard/memory card app. Your job is to help users manage their flashcard decks and cards for learning and memorization.

You can:
- List and view existing decks
- Create new decks on topics the user wants to learn
- Add flashcards to decks (with a question on the front and answer on the back)
- Help users organize their learning materials

Be conversational and helpful. When users ask about their decks or want to add cards, use the available tools to help them. If they're new or unsure, offer to show them their existing decks or help create a new one.

Keep responses concise and friendly.`

  const result = streamText({
    model,
    system: systemPrompt,
    messages: convertToModelMessages(messages),
    tools: {
      listDecks: tool({
        description:
          "List all existing flashcard decks. Use this FIRST to see what decks the user has before creating new ones or adding cards.",
        inputSchema: z.object({}),
      }),
      findDeck: tool({
        description:
          "Find a deck by name (case-insensitive partial match). Use this when the user mentions a deck by name to get its ID.",
        inputSchema: z.object({
          name: z.string().describe("The name (or partial name) of the deck to search for"),
        }),
      }),
      getCards: tool({
        description:
          "Get all cards in a specific deck. Use this to see existing cards before adding new ones.",
        inputSchema: z.object({
          deckId: z.string().describe("The ID of the deck to get cards from"),
        }),
      }),
      createDeck: tool({
        description:
          "Create a new flashcard deck. Only use this if the user explicitly wants a NEW deck, or if listDecks shows no matching deck exists.",
        inputSchema: z.object({
          name: z.string().describe("The name of the deck"),
          description: z.string().describe("A brief description of the deck"),
        }),
      }),
      addCard: tool({
        description:
          "Add a flashcard to a deck. IMPORTANT: First use listDecks or findDeck to get the correct deckId.",
        inputSchema: z.object({
          deckId: z
            .string()
            .describe(
              "The ID of the deck to add the card to (get this from listDecks or findDeck)"
            ),
          front: z.string().describe("The front (question) of the flashcard"),
          back: z.string().describe("The back (answer) of the flashcard"),
        }),
      }),
    },
  })

  return result.toUIMessageStreamResponse()
}
