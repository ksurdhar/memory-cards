import type { Metadata } from "next"
import "@radix-ui/themes/styles.css"
import "./globals.css"
import { Providers } from "@/components/Providers"
import { BottomNav } from "@/components/BottomNav"
import { Box } from "@radix-ui/themes"

export const metadata: Metadata = {
  title: "Memory Cards",
  description: "Spaced repetition learning app",
  manifest: "/manifest.json",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <Box pb="9">{children}</Box>
          <BottomNav />
        </Providers>
      </body>
    </html>
  )
}
