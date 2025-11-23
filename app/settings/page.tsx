"use client"

import { useState } from "react"
import { Container, Text, Flex, Card, Switch, Box } from "@radix-ui/themes"
import { Settings } from "lucide-react"
import { useTheme } from "@/components/Providers"
import { Header } from "@/components/Header"
import { NavigationDrawer } from "@/components/NavigationDrawer"

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  return (
    <Box>
      <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      <Header
        title="Settings"
        icon={<Settings size={20} />}
        onMenuClick={() => setIsDrawerOpen(true)}
      />

      <Container size="1" p="4">
        <Flex direction="column" gap="4">
          <Card>
            <Flex justify="between" align="center">
              <Box>
                <Text as="div" size="2" weight="bold">
                  Dark Mode
                </Text>
                <Text as="div" size="1" color="gray">
                  Adjust the appearance of the app
                </Text>
              </Box>
              <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
            </Flex>
          </Card>

          <Card>
            <Flex justify="between" align="center">
              <Box>
                <Text as="div" size="2" weight="bold">
                  Notifications
                </Text>
                <Text as="div" size="1" color="gray">
                  Daily study reminders
                </Text>
              </Box>
              <Switch defaultChecked />
            </Flex>
          </Card>
        </Flex>
      </Container>
    </Box>
  )
}
