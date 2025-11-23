import { DeckList } from "@/components/DeckList";

export default function Home() {
  return (
    <main className="container mx-auto max-w-md p-4 min-h-screen pb-20">
      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Memory Cards
        </h1>
        <p className="text-slate-500">Spaced repetition made simple.</p>
      </header>
      <DeckList />
    </main>
  );
}
