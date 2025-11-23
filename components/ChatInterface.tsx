"use client"

import { useState, useEffect, useRef } from "react"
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
import { Send, Settings, Sparkles, WifiOff, Menu } from "lucide-react"
import ReactMarkdown from "react-markdown"
import {
  createDeck,
  createCard,
  listAllDecks,
  getCardsByDeck,
  findDeckByName,
  createConversation,
  updateConversationTitle,
  saveMessage,
  getConversationMessages,
  getConversations,
} from "@/lib/db"
import { useOnlineStatus } from "@/lib/hooks"
import { NavigationDrawer } from "./NavigationDrawer"
import { Header } from "./Header"

export function ChatInterface() {
  const [provider, setProvider] = useState("openai")
  const [input, setInput] = useState("")
  const [expandedToolCalls, setExpandedToolCalls] = useState<Set<string>>(new Set())
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const isOnline = useOnlineStatus()
  const lastMessageCountRef = useRef(0)
  const conversationIdRef = useRef<string | null>(null)

  const toggleToolCall = (toolCallId: string) => {
    setExpandedToolCalls((prev) => {
      const next = new Set(prev)
      if (next.has(toolCallId)) {
        next.delete(toolCallId)
      } else {
        next.add(toolCallId)
      }
      return next
    })
  }

  const { messages, status, sendMessage, addToolOutput, setMessages } = useChat({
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

  // Save messages to database when they change
  useEffect(() => {
    const saveNewMessages = async () => {
      if (messages.length === 0) return
      if (messages.length <= lastMessageCountRef.current) return

      // Create conversation if needed (use ref to avoid re-triggering effect)
      let convId = conversationIdRef.current
      if (!convId) {
        convId = await createConversation("New Chat")
        conversationIdRef.current = convId
        setConversationId(convId)
      }

      // Save new messages
      for (let i = lastMessageCountRef.current; i < messages.length; i++) {
        const msg = messages[i]
        // Only save completed messages (not streaming)
        if (msg.role === "user" || (msg.role === "assistant" && status === "ready")) {
          await saveMessage(convId, msg.role, msg.parts)

          // Update title from first user message
          if (i === 0 && msg.role === "user") {
            const textPart = msg.parts.find(
              (p): p is { type: "text"; text: string } => p.type === "text"
            )
            if (textPart) {
              const title = textPart.text.slice(0, 50) + (textPart.text.length > 50 ? "..." : "")
              await updateConversationTitle(convId, title)
            }
          }
        }
      }

      lastMessageCountRef.current = messages.length
    }

    if (status === "ready") {
      saveNewMessages()
    }
  }, [messages, status])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleNewChat = () => {
    conversationIdRef.current = null
    setConversationId(null)
    setMessages([])
    lastMessageCountRef.current = 0
    setExpandedToolCalls(new Set())
  }

  const handleSelectConversation = async (id: string) => {
    const savedMessages = await getConversationMessages(id)
    // Update ref and state together
    conversationIdRef.current = id
    setConversationId(id)
    // Convert saved messages to UIMessage format
    const uiMessages = savedMessages.map((msg) => ({
      id: msg.id,
      role: msg.role as "user" | "assistant",
      parts: msg.parts as Array<{ type: string; text?: string }>,
    }))
    lastMessageCountRef.current = uiMessages.length
    setMessages(uiMessages as Parameters<typeof setMessages>[0])
    setExpandedToolCalls(new Set())
  }

  // Auto-load most recent conversation if it was active within last 30 minutes
  useEffect(() => {
    const loadRecentConversation = async () => {
      const conversations = await getConversations()
      if (conversations.length === 0) return

      const mostRecent = conversations[0]
      const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000
      if (mostRecent.updatedAt.getTime() > thirtyMinutesAgo) {
        handleSelectConversation(mostRecent.id)
      }
    }
    loadRecentConversation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        currentConversationId={conversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
      />
      <Flex direction="column" style={{ height: "100vh" }}>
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
            <IconButton variant="ghost" size="2" onClick={() => setIsDrawerOpen(true)}>
              <Menu size={20} />
            </IconButton>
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
              <Dialog.Title>AI Provider</Dialog.Title>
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
              {messages.map((m) => {
                const toolLabelsInProgress: Record<string, string> = {
                  listDecks: "Listing decks...",
                  findDeck: "Finding deck...",
                  getCards: "Getting cards...",
                  createDeck: "Creating deck...",
                  addCard: "Adding card...",
                }
                const toolLabelsComplete: Record<string, string> = {
                  listDecks: "Listed decks",
                  findDeck: "Found deck",
                  getCards: "Got cards",
                  createDeck: "Created deck",
                  addCard: "Added card",
                }
                const toolParts = m.parts.filter(
                  (p): p is typeof p & { state: string } =>
                    p.type === "tool-listDecks" ||
                    p.type === "tool-findDeck" ||
                    p.type === "tool-getCards" ||
                    p.type === "tool-createDeck" ||
                    p.type === "tool-addCard"
                )
                const textParts = m.parts.filter(
                  (p): p is typeof p & { text: string } => p.type === "text"
                )

                return (
                  <Flex key={m.id} direction="column" gap="2">
                    {/* Tool calls as separate row */}
                    {toolParts.length > 0 && (
                      <Flex direction="column" gap="1" px="3" py="2">
                        {toolParts.map((part, index) => {
                          const toolName = part.type.replace("tool-", "")
                          const isDone = part.state === "output-available"
                          const label = isDone
                            ? toolLabelsComplete[toolName]
                            : toolLabelsInProgress[toolName] || `${toolName}...`
                          const toolCallId = `${m.id}-${index}`
                          const isExpanded = expandedToolCalls.has(toolCallId)
                          const output =
                            isDone && "output" in part ? (part as { output: unknown }).output : null

                          return (
                            <Flex key={index} direction="column" gap="1">
                              <Flex
                                align="center"
                                gap="1"
                                onClick={() => isDone && toggleToolCall(toolCallId)}
                                style={{ cursor: isDone ? "pointer" : "default" }}
                              >
                                <Text
                                  size="2"
                                  color="gray"
                                  className={!isDone ? "animate-pulse" : ""}
                                >
                                  {label}
                                </Text>
                                {isDone && (
                                  <Text size="2" color="green">
                                    ✓
                                  </Text>
                                )}
                              </Flex>
                              {isDone && isExpanded && output !== null ? (
                                <Box
                                  px="2"
                                  py="1"
                                  style={{
                                    background: "var(--gray-a2)",
                                    borderRadius: "var(--radius-2)",
                                    fontSize: "var(--font-size-1)",
                                    maxHeight: "150px",
                                    overflow: "auto",
                                  }}
                                >
                                  <pre
                                    style={{
                                      margin: 0,
                                      whiteSpace: "pre-wrap",
                                      wordBreak: "break-word",
                                    }}
                                  >
                                    {JSON.stringify(output, null, 2)}
                                  </pre>
                                </Box>
                              ) : null}
                            </Flex>
                          )
                        })}
                      </Flex>
                    )}
                    {/* Text content as message bubble */}
                    {textParts.length > 0 && (
                      <Flex justify={m.role === "user" ? "end" : "start"}>
                        <Box
                          px="3"
                          py="2"
                          style={{
                            maxWidth: m.role === "user" ? "85%" : "100%",
                            borderRadius: "var(--radius-3)",
                            background: m.role === "user" ? "var(--accent-9)" : "transparent",
                            color: m.role === "user" ? "white" : "var(--gray-12)",
                          }}
                        >
                          {textParts.map((part, index) =>
                            m.role === "assistant" ? (
                              <Box
                                key={index}
                                className="chat-markdown"
                                style={{ fontSize: "var(--font-size-2)" }}
                              >
                                <ReactMarkdown>{part.text}</ReactMarkdown>
                              </Box>
                            ) : (
                              <Text key={index} size="2">
                                {part.text}
                              </Text>
                            )
                          )}
                        </Box>
                      </Flex>
                    )}
                  </Flex>
                )
              })}
              {(() => {
                // Only show "Thinking..." when:
                // 1. We're loading (submitted or streaming)
                // 2. The last message is from user OR we don't have assistant content yet
                // Don't show when we have tool calls in progress or are streaming text
                if (!isLoading) return null

                const lastMessage = messages[messages.length - 1]
                if (!lastMessage) return null

                // If last message is from user, show thinking
                if (lastMessage.role === "user") {
                  return (
                    <Flex justify="start" px="3" py="2">
                      <Text size="2" color="gray" className="animate-pulse">
                        Thinking...
                      </Text>
                    </Flex>
                  )
                }

                // If last message is assistant, check if it has any content
                const hasToolParts = lastMessage.parts.some(
                  (p) =>
                    p.type === "tool-listDecks" ||
                    p.type === "tool-findDeck" ||
                    p.type === "tool-getCards" ||
                    p.type === "tool-createDeck" ||
                    p.type === "tool-addCard"
                )
                const hasTextParts = lastMessage.parts.some(
                  (p) => p.type === "text" && (p as { text: string }).text.length > 0
                )

                // Don't show thinking if we have tool calls or text streaming
                if (hasToolParts || hasTextParts) return null

                return (
                  <Flex justify="start" px="3" py="2">
                    <Text size="2" color="gray" className="animate-pulse">
                      Thinking...
                    </Text>
                  </Flex>
                )
              })()}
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
    </>
  )
}
