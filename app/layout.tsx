import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ChatInterface } from "@/components/ChatInterface";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Memory Cards",
  description: "Spaced repetition learning app",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <ChatInterface />
      </body>
    </html>
  );
}
