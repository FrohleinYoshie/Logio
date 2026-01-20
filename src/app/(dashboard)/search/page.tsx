import { Header } from "@/components/header";
import { KnowledgeChat } from "@/components/knowledge-chat";

export default function SearchPage() {
  return (
    <div className="flex h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex flex-1 flex-col overflow-hidden">
        <KnowledgeChat />
      </main>
    </div>
  );
}
