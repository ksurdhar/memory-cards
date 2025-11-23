// @ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MessageCircle, X, Send, Settings } from "lucide-react"
import { createDeck, createCard } from "@/lib/db"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function ChatInterface() {
  const [isOpen, setIsOpen] = useState(false)
  const [provider, setProvider] = useState("openai")

  const { messages, input, handleInputChange, handleSubmit, addToolResult } = useChat({
    api: "/api/chat",
    body: { provider },
    maxSteps: 5, // Allow multi-step for tools
    async onToolCall({ toolCall }) {
      if (toolCall.toolName === 'createDeck') {
        const { name, description } = toolCall.args as any;
        const id = await createDeck(name, description);
        addToolResult({
          toolCallId: toolCall.toolCallId,
          result: { id, message: `Deck '${name}' created successfully.` }
        });
      }
      if (toolCall.toolName === 'addCard') {
        const { deckId, front, back } = toolCall.args as any;
        const id = await createCard(deckId, front, back);
        addToolResult({
          toolCallId: toolCall.toolCallId,
          result: { id, message: "Card added successfully." }
        });
      }
    },
  })

  return (
    <>
      {/* Floating Button */}
      <Button
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg z-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X /> : <MessageCircle />}
      </Button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 w-[90vw] max-w-[400px] h-[600px] max-h-[80vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold">AI Assistant</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Settings className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <label className="text-sm font-medium mb-2 block">AI Provider</label>
                  <select
                    className="w-full p-2 border rounded-md"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                  >
                    <option value="openai">OpenAI (GPT-4o)</option>
                    <option value="anthropic">Anthropic (Claude 3.5 Sonnet)</option>
                  </select>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex w-full",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-4 py-2 text-sm",
                    m.role === "user"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-900"
                  )}
                >
                  {m.content}
                  {/* Render tool invocations if any (optional, usually hidden or styled) */}
                  {m.toolInvocations?.map((toolInvocation) => (
                    <div key={toolInvocation.toolCallId} className="mt-2 text-xs opacity-70 border-t border-slate-200 pt-1">
                      {toolInvocation.toolName === 'createDeck' && "Creating deck..."}
                      {toolInvocation.toolName === 'addCard' && "Adding card..."}
                      {'result' in toolInvocation && (
                        <span className="text-green-600 ml-1">Done</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-white">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={handleInputChange}
                placeholder="Create a deck about..."
                className="flex-1"
              />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
