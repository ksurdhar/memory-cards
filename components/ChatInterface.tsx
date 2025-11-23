// @ts-nocheck
"use client"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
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
} from "@radix-ui/themes"
import { MessageCircle, X, Send, Settings, Sparkles } from "lucide-react"
import { createDeck, createCard } from "@/lib/db"

export function ChatInterface() {
  const [isOpen, setIsOpen] = useState(false)
  const [provider, setProvider] = useState("openai")

  const { messages, input, handleInputChange, handleSubmit, addToolResult, isLoading } = useChat({
    api: "/api/chat",
    body: { provider },
    maxSteps: 5,
    async onToolCall({ toolCall }) {
      if (toolCall.toolName === "createDeck") {
        const { name, description } = toolCall.args as any
        const id = await createDeck(name, description)
        addToolResult({
          toolCallId: toolCall.toolCallId,
          result: { id, message: `Deck '${name}' created successfully.` },
        })
      }
      if (toolCall.toolName === "addCard") {
        const { deckId, front, back } = toolCall.args as any
        const id = await createCard(deckId, front, back)
        addToolResult({
          toolCallId: toolCall.toolCallId,
          result: { id, message: "Card added successfully." },
        })
      }
    },
  })

  return (
    <>
      {/* Floating Action Button */}
      <Box position="fixed" bottom="4" right="4" style={{ zIndex: 50 }}>
        <IconButton
          size="4"
          radius="full"
          variant="solid"
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: 56,
            height: 56,
            boxShadow: "0 4px 14px 0 rgba(0, 0, 0, 0.25)",
          }}
        >
          {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        </IconButton>
      </Box>

      {/* Chat Window */}
      {isOpen && (
        <Card
          size="1"
          style={{
            position: "fixed",
            bottom: 80,
            right: 16,
            width: "min(90vw, 400px)",
            height: "min(80vh, 600px)",
            zIndex: 50,
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          }}
        >
          {/* Header */}
          <Flex
            align="center"
            justify="between"
            p="3"
            style={{
              borderBottom: "1px solid var(--gray-a5)",
              background: "var(--gray-a2)",
            }}
          >
            <Flex align="center" gap="2">
              <Sparkles size={18} style={{ color: "var(--accent-9)" }} />
              <Text weight="medium" size="3">
                AI Assistant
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
              <Flex direction="column" gap="3" p="3">
                {messages.length === 0 && (
                  <Flex direction="column" align="center" justify="center" py="9" gap="2">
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
                      <Text size="2">{m.content}</Text>
                      {m.toolInvocations?.map((toolInvocation) => (
                        <Flex
                          key={toolInvocation.toolCallId}
                          mt="2"
                          pt="2"
                          align="center"
                          gap="1"
                          style={{
                            borderTop: "1px solid var(--gray-a5)",
                            opacity: 0.8,
                          }}
                        >
                          <Text size="1">
                            {toolInvocation.toolName === "createDeck" && "Creating deck..."}
                            {toolInvocation.toolName === "addCard" && "Adding card..."}
                          </Text>
                          {"result" in toolInvocation && (
                            <Text size="1" color="green">
                              Done
                            </Text>
                          )}
                        </Flex>
                      ))}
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
            <form onSubmit={handleSubmit}>
              <Flex gap="2">
                <Box flexGrow="1">
                  <TextField.Root
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Create a deck about..."
                    size="2"
                  />
                </Box>
                <IconButton type="submit" size="2" disabled={isLoading}>
                  <Send size={16} />
                </IconButton>
              </Flex>
            </form>
          </Box>
        </Card>
      )}
    </>
  )
}
