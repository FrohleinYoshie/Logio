import { Header } from "@/components/header";
import { Chat } from "@/components/chat";

export default function ChatPage() {
  return (
    <div className="flex h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex-1 overflow-hidden">
        <Chat />
      </main>
    </div>
  );
}
