"use client";

import { useState, useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";
import { HiOutlineBookOpen, /* HiOutlineDocumentText */ } from "react-icons/hi";
import { styles } from "@/lib/styles";

export function KnowledgeChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/knowledge-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: input.trim() }),
      });

      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.answer,
        // sources: data.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Knowledge chat error:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "エラーが発生しました。もう一度お試しください。",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // const formatSimilarity = (similarity: number) => {
  //   return `${Math.round(similarity * 100)}%`;
  // };

  return (
    <div className="flex h-full flex-col">
      {/* メッセージエリア */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center py-20">
              <div className="text-center">
                <HiOutlineBookOpen className="mx-auto h-16 w-16 text-blue-500" />
                <h2 className="mt-4 text-xl font-semibold text-zinc-700 dark:text-zinc-300">
                  ナレッジベースに質問
                </h2>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  保存した日報を基に回答します。
                  <br />
                  自然言語で質問してください。
                </p>
                <div className="mt-6 space-y-2 text-left">
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">例:</p>
                  <div className="space-y-2">
                    {[
                      "最近苦戦したことは？",
                      "学んだことをまとめて",
                      "次のアクションを教えて",
                    ].map((example) => (
                      <button
                        key={example}
                        onClick={() => setInput(example)}
                        className="block w-full rounded-lg border border-zinc-200 bg-white px-4 py-2 text-left text-sm text-zinc-600 transition-colors hover:border-blue-300 hover:bg-blue-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-blue-600 dark:hover:bg-blue-900/20"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <div
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-2 ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  </div>
                </div>

                {/* 参照元を表示 */}
                {/* {message.role === "assistant" &&
                  message.sources &&
                  message.sources.length > 0 && (
                    <div className="ml-4 flex flex-wrap gap-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        参照:
                      </span>
                      {message.sources.map((source) => (
                        <span
                          key={source.id}
                          className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        >
                          <HiOutlineDocumentText className="h-3 w-3" />
                          {source.title}
                          <span className="text-blue-500 dark:text-blue-500">
                            ({formatSimilarity(source.similarity)})
                          </span>
                        </span>
                      ))}
                    </div>
                  )} */}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 入力エリア */}
      <div className="border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ナレッジベースに質問..."
              disabled={isLoading}
              className={styles.chatInput}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={styles.buttonSubmit}
            >
              {isLoading ? "検索中..." : "質問"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
