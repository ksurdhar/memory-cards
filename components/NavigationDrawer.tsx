"use client"

import { useState, useEffect } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db, deleteConversation } from "@/lib/db"
import { Box, Flex, Text, IconButton, ScrollArea, Button } from "@radix-ui/themes"
import {
  X,
  Trash2,
  Plus,
  MessageSquare,
  Layers,
  BookOpen,
  MessageCircle,
  User,
  Settings,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

interface NavigationDrawerProps {
  isOpen: boolean
  onClose: () => void
  currentConversationId?: string | null
  onSelectConversation?: (id: string) => void
  onNewChat?: () => void
}

const navItems = [
  { href: "/", label: "Decks", icon: Layers },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function NavigationDrawer({
  isOpen,
  onClose,
  currentConversationId,
  onSelectConversation,
  onNewChat,
}: NavigationDrawerProps) {
  const pathname = usePathname()
  const router = useRouter()

  const conversations = useLiveQuery(() =>
    db.conversations.orderBy("updatedAt").reverse().toArray()
  )

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm("Delete this conversation?")) {
      await deleteConversation(id)
      if (currentConversationId === id && onNewChat) {
        onNewChat()
      }
    }
  }

  const handleSelectConversation = (id: string) => {
    if (pathname !== "/chat") {
      router.push("/chat")
    }
    onSelectConversation?.(id)
    onClose()
  }

  const handleNewChat = () => {
    if (pathname !== "/chat") {
      router.push("/chat")
    }
    onNewChat?.()
    onClose()
  }

  // Animation state - keep mounted during close animation
  const [shouldRender, setShouldRender] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (isOpen) {
      // First mount the component
      setShouldRender(true)
    } else if (shouldRender) {
      // Start close animation
      setIsAnimating(false)
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => {
        setShouldRender(false)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen, shouldRender])

  // Trigger open animation after mount
  useEffect(() => {
    if (shouldRender && isOpen && !isAnimating) {
      // Use setTimeout to ensure the initial state is painted first
      const timer = setTimeout(() => {
        setIsAnimating(true)
      }, 10)
      return () => clearTimeout(timer)
    }
  }, [shouldRender, isOpen, isAnimating])

  if (!shouldRender) return null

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
          opacity: isAnimating ? 1 : 0,
          transition: "opacity 0.3s ease",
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
          transform: isAnimating ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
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
            Memory Cards
          </Text>
          <IconButton variant="ghost" size="2" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </Flex>

        <ScrollArea style={{ flex: 1 }}>
          {/* Navigation Section */}
          <Box p="3">
            <Text size="1" color="gray" weight="medium" mb="2" style={{ display: "block" }}>
              NAVIGATION
            </Text>
            <Flex direction="column" gap="1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    style={{ textDecoration: "none" }}
                  >
                    <Flex
                      align="center"
                      gap="2"
                      p="2"
                      style={{
                        borderRadius: "var(--radius-2)",
                        background: isActive ? "var(--accent-a3)" : "transparent",
                        cursor: "pointer",
                      }}
                      className="hover:bg-[var(--gray-a3)]"
                    >
                      <Icon
                        size={18}
                        style={{ color: isActive ? "var(--accent-9)" : "var(--gray-9)" }}
                      />
                      <Text
                        size="2"
                        weight={isActive ? "medium" : "regular"}
                        style={{ color: isActive ? "var(--accent-11)" : "var(--gray-12)" }}
                      >
                        {item.label}
                      </Text>
                    </Flex>
                  </Link>
                )
              })}
            </Flex>
          </Box>

          {/* Divider */}
          <Box style={{ borderTop: "1px solid var(--gray-a5)", margin: "0 12px" }} />

          {/* Chat History Section */}
          <Box p="3">
            <Text size="1" color="gray" weight="medium" mb="2" style={{ display: "block" }}>
              CHATS
            </Text>

            {/* New Chat Button */}
            <Button
              variant="soft"
              style={{ width: "100%", marginBottom: "8px" }}
              onClick={handleNewChat}
            >
              <Plus size={16} />
              New Chat
            </Button>

            {/* Conversations List */}
            <Flex direction="column" gap="1">
              {conversations?.length === 0 && (
                <Text size="2" color="gray" align="center" style={{ padding: "12px" }}>
                  No conversations yet
                </Text>
              )}
              {conversations?.map((conv) => (
                <Flex
                  key={conv.id}
                  align="center"
                  gap="2"
                  p="2"
                  onClick={() => handleSelectConversation(conv.id)}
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
          </Box>
        </ScrollArea>
      </Box>
    </>
  )
}
