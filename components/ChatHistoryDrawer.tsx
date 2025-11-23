"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { db, deleteConversation } from "@/lib/db"
import { Box, Flex, Text, IconButton, ScrollArea, Button } from "@radix-ui/themes"
import { X, Trash2, Plus, MessageSquare } from "lucide-react"

interface ChatHistoryDrawerProps {
  isOpen: boolean
  onClose: () => void
  currentConversationId: string | null
  onSelectConversation: (id: string) => void
  onNewChat: () => void
}

export function ChatHistoryDrawer({
  isOpen,
  onClose,
  currentConversationId,
  onSelectConversation,
  onNewChat,
}: ChatHistoryDrawerProps) {
  const conversations = useLiveQuery(() =>
    db.conversations.orderBy("updatedAt").reverse().toArray()
  )

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm("Delete this conversation?")) {
      await deleteConversation(id)
      if (currentConversationId === id) {
        onNewChat()
      }
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <Box
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.5)",
          zIndex: 40,
        }}
      />
      {/* Drawer */}
      <Box
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: "280px",
          background: "var(--color-background)",
          borderRight: "1px solid var(--gray-a5)",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Flex
          align="center"
          justify="between"
          p="3"
          style={{ borderBottom: "1px solid var(--gray-a5)" }}
        >
          <Text weight="medium" size="3">
            Chat History
          </Text>
          <IconButton variant="ghost" size="2" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </Flex>

        {/* New Chat Button */}
        <Box p="3">
          <Button
            variant="soft"
            style={{ width: "100%" }}
            onClick={() => {
              onNewChat()
              onClose()
            }}
          >
            <Plus size={16} />
            New Chat
          </Button>
        </Box>

        {/* Conversations List */}
        <ScrollArea style={{ flex: 1 }}>
          <Flex direction="column" gap="1" p="2">
            {conversations?.length === 0 && (
              <Text size="2" color="gray" align="center" style={{ padding: "20px" }}>
                No conversations yet
              </Text>
            )}
            {conversations?.map((conv) => (
              <Flex
                key={conv.id}
                align="center"
                gap="2"
                p="2"
                onClick={() => {
                  onSelectConversation(conv.id)
                  onClose()
                }}
                style={{
                  borderRadius: "var(--radius-2)",
                  cursor: "pointer",
                  background:
                    currentConversationId === conv.id ? "var(--accent-a3)" : "transparent",
                }}
                className="hover:bg-[var(--gray-a3)]"
              >
                <MessageSquare size={16} style={{ flexShrink: 0, color: "var(--gray-9)" }} />
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    size="2"
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      display: "block",
                    }}
                  >
                    {conv.title}
                  </Text>
                  <Text size="1" color="gray">
                    {conv.updatedAt.toLocaleDateString()}
                  </Text>
                </Box>
                <IconButton
                  variant="ghost"
                  size="1"
                  color="red"
                  onClick={(e) => handleDelete(e, conv.id)}
                >
                  <Trash2 size={14} />
                </IconButton>
              </Flex>
            ))}
          </Flex>
        </ScrollArea>
      </Box>
    </>
  )
}
