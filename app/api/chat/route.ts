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
      createDeck: tool({
        description: "Create a new flashcard deck",
        inputSchema: z.object({
          name: z.string().describe("The name of the deck"),
          description: z.string().describe("A brief description of the deck"),
        }),
      }),
      addCard: tool({
        description: "Add a flashcard to a deck",
        inputSchema: z.object({
          deckId: z.string().describe("The ID of the deck to add the card to"),
          front: z.string().describe("The front (question) of the flashcard"),
          back: z.string().describe("The back (answer) of the flashcard"),
        }),
      }),
    },
  })

  return result.toUIMessageStreamResponse()
}
