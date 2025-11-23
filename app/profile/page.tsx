"use client"

import { Container, Heading, Text, Flex, Card, Switch, Box } from "@radix-ui/themes"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import Link from "next/link"
import { ChevronRight, BarChart3 } from "lucide-react"

export default function ProfilePage() {
  const decks = useLiveQuery(() => db.decks.toArray())

  return (
    <Container size="1" p="4">
      <Heading mb="6">Profile</Heading>

      <Flex direction="column" gap="6">
        {/* Statistics Section */}
        <Box>
          <Heading size="3" mb="3" color="gray">
            Statistics
          </Heading>
          <Flex direction="column" gap="3">
            {decks?.map((deck) => (
              <Link
                key={deck.id}
                href={`/deck/${deck.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <Card>
                  <Flex justify="between" align="center">
                    <Flex align="center" gap="3">
                      <Box
                        p="2"
                        style={{ background: "var(--accent-3)", borderRadius: "var(--radius-3)" }}
                      >
                        <BarChart3 size={20} color="var(--accent-9)" />
                      </Box>
                      <Box>
                        <Text as="div" size="2" weight="bold">
                          {deck.name}
                        </Text>
                        <Text as="div" size="1" color="gray">
                          View Stats & Cards
                        </Text>
                      </Box>
                    </Flex>
                    <ChevronRight size={20} color="var(--gray-8)" />
                  </Flex>
                </Card>
              </Link>
            ))}
            {decks?.length === 0 && (
              <Text size="2" color="gray">
                No decks found.
              </Text>
            )}
          </Flex>
        </Box>

        {/* Settings Section */}
        <Box>
          <Heading size="3" mb="3" color="gray">
            Settings
          </Heading>
          <Flex direction="column" gap="3">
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
                <Switch defaultChecked />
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
        </Box>
      </Flex>
    </Container>
  )
}
