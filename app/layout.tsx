import type { Metadata } from "next"
import "@radix-ui/themes/styles.css"
import "./globals.css"
import { ChatInterface } from "@/components/ChatInterface"
import { Providers } from "@/components/Providers"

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
          {children}
          <ChatInterface />
        </Providers>
      </body>
    </html>
  )
}
