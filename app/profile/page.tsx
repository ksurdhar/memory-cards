"use client"

import { Container, Text, Flex, Card, Switch, Box } from "@radix-ui/themes"
import { Settings } from "lucide-react"
import { useTheme } from "@/components/Providers"

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Box>
      <Box
        p="3"
        style={{
          background: "var(--color-background)",
          borderBottom: "1px solid var(--gray-a5)",
        }}
      >
        <Flex align="center" gap="2">
          <Settings size={20} />
          <Text weight="medium" size="4">
            Settings
          </Text>
        </Flex>
      </Box>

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
