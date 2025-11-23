"use client"

import { useState } from "react"
import { Container, Text, Flex, Box, Avatar } from "@radix-ui/themes"
import { User } from "lucide-react"
import { Header } from "@/components/Header"
import { NavigationDrawer } from "@/components/NavigationDrawer"

export default function ProfilePage() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  return (
    <Box>
      <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <Header title="Profile" icon={<User size={20} />} onMenuClick={() => setIsDrawerOpen(true)} />

      <Container size="1" p="4">
        <Flex
          direction="column"
          align="center"
          justify="center"
          gap="4"
          style={{ minHeight: "calc(100vh - 120px)" }}
        >
          <Avatar size="8" fallback="U" radius="full" />
          <Text size="4" weight="medium">
            Guest User
          </Text>
          <Text size="2" color="gray" align="center">
            Profile features coming soon
          </Text>
        </Flex>
      </Container>
    </Box>
  )
}
