"use client"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import {
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  IconButton,
  ScrollArea,
  Select,
  Text,
  TextField,
  Callout,
} from "@radix-ui/themes"
import { Send, Settings, Sparkles, WifiOff } from "lucide-react"
import { createDeck, createCard, listAllDecks, getCardsByDeck, findDeckByName } from "@/lib/db"
import { useOnlineStatus } from "@/lib/hooks"

export function ChatInterface() {
  const [provider, setProvider] = useState("openai")
  const [input, setInput] = useState("")
  const isOnline = useOnlineStatus()

  const { messages, status, sendMessage, addToolOutput } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { provider },
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      // Read operations
      if (toolCall.toolName === "listDecks") {
        const decks = await listAllDecks()
        addToolOutput({
          tool: "listDecks",
          toolCallId: toolCall.toolCallId,
          output: { decks, message: `Found ${decks.length} deck(s).` },
        })
      }
      if (toolCall.toolName === "findDeck") {
        const { name } = toolCall.input as { name: string }
        const matches = await findDeckByName(name)
        addToolOutput({
          tool: "findDeck",
          toolCallId: toolCall.toolCallId,
          output: { matches, message: `Found ${matches.length} matching deck(s).` },
        })
      }
      if (toolCall.toolName === "getCards") {
        const { deckId } = toolCall.input as { deckId: string }
        const cards = await getCardsByDeck(deckId)
        addToolOutput({
          tool: "getCards",
          toolCallId: toolCall.toolCallId,
          output: { cards, message: `Found ${cards.length} card(s) in deck.` },
        })
      }
      // Write operations
      if (toolCall.toolName === "createDeck") {
        const { name, description } = toolCall.input as { name: string; description: string }
        const id = await createDeck(name, description)
        addToolOutput({
          tool: "createDeck",
          toolCallId: toolCall.toolCallId,
          output: { id, message: `Deck '${name}' created successfully.` },
        })
      }
      if (toolCall.toolName === "addCard") {
        const { deckId, front, back } = toolCall.input as {
          deckId: string
          front: string
          back: string
        }
        const id = await createCard(deckId, front, back)
        addToolOutput({
          tool: "addCard",
          toolCallId: toolCall.toolCallId,
          output: { id, message: "Card added successfully." },
        })
      }
    },
  })

  const isLoading = status === "streaming" || status === "submitted"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    sendMessage({ text: input })
    setInput("")
  }

  return (
    <Flex direction="column" style={{ height: "calc(100vh - 60px)" }}>
      {/* Header */}
      <Flex
        align="center"
        justify="between"
        p="3"
        style={{
          borderBottom: "1px solid var(--gray-a5)",
          background: "var(--color-background)",
        }}
      >
        <Flex align="center" gap="2">
          <Sparkles size={20} style={{ color: "var(--accent-9)" }} />
          <Text weight="medium" size="4">
            Chat
          </Text>
        </Flex>
        <Dialog.Root>
          <Dialog.Trigger>
            <IconButton variant="ghost" size="2">
              <Settings size={16} />
            </IconButton>
          </Dialog.Trigger>
          <Dialog.Content maxWidth="350px">
            <Dialog.Title>Settings</Dialog.Title>
            <Dialog.Description size="2" color="gray" mb="4">
              Configure your AI assistant preferences.
            </Dialog.Description>
            <Flex direction="column" gap="2">
              <Text as="label" size="2" weight="medium">
                AI Provider
              </Text>
              <Select.Root value={provider} onValueChange={setProvider}>
                <Select.Trigger />
                <Select.Content>
                  <Select.Item value="openai">OpenAI (GPT-4o)</Select.Item>
                  <Select.Item value="anthropic">Anthropic (Claude 3.5 Sonnet)</Select.Item>
                </Select.Content>
              </Select.Root>
            </Flex>
            <Flex gap="3" mt="4" justify="end">
              <Dialog.Close>
                <Button variant="soft">Done</Button>
              </Dialog.Close>
            </Flex>
          </Dialog.Content>
        </Dialog.Root>
      </Flex>

      {/* Messages */}
      <Box flexGrow="1" style={{ overflow: "hidden" }}>
        <ScrollArea type="auto" scrollbars="vertical" style={{ height: "100%" }}>
          <Flex
            direction="column"
            gap="3"
            p="3"
            style={{ minHeight: "100%" }}
            justify={messages.length === 0 ? "center" : "start"}
          >
            {messages.length === 0 && (
              <Flex direction="column" align="center" justify="center" gap="2">
                <Sparkles size={32} style={{ color: "var(--gray-8)" }} />
                <Text size="2" color="gray" align="center">
                  Ask me to create decks or add flashcards!
                </Text>
                <Text size="1" color="gray" align="center">
                  Try: "Create a deck about French vocabulary"
                </Text>
              </Flex>
            )}
            {messages.map((m) => (
              <Flex key={m.id} justify={m.role === "user" ? "end" : "start"}>
                <Box
                  px="3"
                  py="2"
                  style={{
                    maxWidth: "85%",
                    borderRadius: "var(--radius-3)",
                    background: m.role === "user" ? "var(--accent-9)" : "var(--gray-a3)",
                    color: m.role === "user" ? "white" : "var(--gray-12)",
                  }}
                >
                  {m.parts.map((part, index) => {
                    if (part.type === "text") {
                      return (
                        <Text key={index} size="2">
                          {part.text}
                        </Text>
                      )
                    }
                    if (
                      part.type === "tool-listDecks" ||
                      part.type === "tool-findDeck" ||
                      part.type === "tool-getCards" ||
                      part.type === "tool-createDeck" ||
                      part.type === "tool-addCard"
                    ) {
                      const toolName = part.type.replace("tool-", "")
                      const isDone = part.state === "output-available"
                      const toolLabels: Record<string, string> = {
                        listDecks: "Listing decks...",
                        findDeck: "Finding deck...",
                        getCards: "Getting cards...",
                        createDeck: "Creating deck...",
                        addCard: "Adding card...",
                      }
                      return (
                        <Flex
                          key={index}
                          mt="2"
                          pt="2"
                          align="center"
                          gap="1"
                          style={{
                            borderTop: "1px solid var(--gray-a5)",
                            opacity: 0.8,
                          }}
                        >
                          <Text size="1">{toolLabels[toolName] || `${toolName}...`}</Text>
                          {isDone && (
                            <Text size="1" color="green">
                              Done
                            </Text>
                          )}
                        </Flex>
                      )
                    }
                    return null
                  })}
                </Box>
              </Flex>
            ))}
            {isLoading && (
              <Flex justify="start">
                <Box
                  px="3"
                  py="2"
                  style={{
                    borderRadius: "var(--radius-3)",
                    background: "var(--gray-a3)",
                  }}
                >
                  <Text size="2" color="gray">
                    Thinking...
                  </Text>
                </Box>
              </Flex>
            )}
          </Flex>
        </ScrollArea>
      </Box>

      {/* Input */}
      <Box
        p="3"
        style={{
          borderTop: "1px solid var(--gray-a5)",
          background: "var(--color-background)",
        }}
      >
        {!isOnline && (
          <Callout.Root color="red" size="1" mb="3">
            <Callout.Icon>
              <WifiOff size={16} />
            </Callout.Icon>
            <Callout.Text>You are offline. Chat is unavailable.</Callout.Text>
          </Callout.Root>
        )}
        <form onSubmit={handleSubmit}>
          <Flex gap="2">
            <Box flexGrow="1">
              <TextField.Root
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isOnline ? "Create a deck about..." : "Offline"}
                size="2"
                disabled={!isOnline || isLoading}
              />
            </Box>
            <IconButton type="submit" size="2" disabled={!isOnline || isLoading || !input.trim()}>
              <Send size={16} />
            </IconButton>
          </Flex>
        </form>
      </Box>
    </Flex>
  )
}
