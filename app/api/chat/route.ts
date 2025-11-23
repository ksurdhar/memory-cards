import { openai } from "@ai-sdk/openai"
import { anthropic } from "@ai-sdk/anthropic"
import { streamText, tool, convertToModelMessages } from "ai"
import { z } from "zod"

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, provider } = await req.json()

  const model =
    provider === "anthropic" ? anthropic("claude-3-5-sonnet-20240620") : openai("gpt-4o")

  const result = streamText({
    model,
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
