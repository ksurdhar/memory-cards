"use client"

import { Flex, Box, Text } from "@radix-ui/themes"
import { Layers, BookOpen, Settings, MessageCircle } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function BottomNav() {
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path

  const NavItem = ({
    href,
    icon: Icon,
    label,
    active,
  }: {
    href: string
    icon: any
    label: string
    active: boolean
  }) => (
    <Link href={href} style={{ textDecoration: "none", flex: 1 }}>
      <Flex
        direction="column"
        align="center"
        gap="1"
        style={{ opacity: active ? 1 : 0.6, transition: "opacity 0.2s" }}
      >
        <Icon size={24} color={active ? "var(--accent-9)" : "var(--gray-9)"} />
        <Text
          size="1"
          weight="medium"
          style={{ color: active ? "var(--accent-9)" : "var(--gray-9)" }}
        >
          {label}
        </Text>
      </Flex>
    </Link>
  )

  return (
    <Box
      position="fixed"
      bottom="0"
      left="0"
      right="0"
      style={{
        backgroundColor: "var(--color-background)",
        borderTop: "1px solid var(--gray-a5)",
        zIndex: 50,
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <Flex justify="between" align="center" px="2" py="3">
        <NavItem href="/" icon={Layers} label="Decks" active={isActive("/")} />
        <NavItem href="/study" icon={BookOpen} label="Study" active={isActive("/study")} />
        <NavItem href="/chat" icon={MessageCircle} label="Chat" active={isActive("/chat")} />
        <NavItem href="/settings" icon={Settings} label="Settings" active={isActive("/settings")} />
      </Flex>
    </Box>
  )
}
