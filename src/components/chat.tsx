"use client";

import { useState, useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";
import { HiOutlineDocumentText, HiCheck, HiOutlineCloudDownload } from "react-icons/hi";
import { styles } from "@/lib/styles";
import { useAuth } from "@/contexts/auth-context";

interface MarkdownBlock {
  fullMatch: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

interface ChatProps {
  initialMessages?: ChatMessage[];
  conversationId?: string;
}

// ```markdown ... ``` パターンを検出
function extractMarkdownBlocks(text: string): MarkdownBlock[] {
  const pattern = /```markdown\n([\s\S]*?)\n```/g;
  const blocks: MarkdownBlock[] = [];
  let match;

  while ((match = pattern.exec(text)) !== null) {
    blocks.push({
      fullMatch: match[0],
      content: match[1],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
  }

  return blocks;
}

// メッセージ内容をレンダリング（markdownブロックを特別扱い）
function MessageContent({
  content,
  onSaveReport,
  savedReports,
}: {
  content: string;
  onSaveReport: (content: string) => void;
  savedReports: Set<string>;
}) {
  const blocks = extractMarkdownBlocks(content);

  if (blocks.length === 0) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  blocks.forEach((block, index) => {
    if (block.startIndex > lastIndex) {
      parts.push(
        <span key={`text-${index}`} className="whitespace-pre-wrap">
          {content.slice(lastIndex, block.startIndex)}
        </span>
      );
    }

    const isSaved = savedReports.has(block.content);
    parts.push(
      <div
        key={`md-${index}`}
        className="my-3 rounded-lg border-2 border-green-500 bg-green-50 p-4 dark:border-green-600 dark:bg-green-900/20"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400">
            <HiOutlineDocumentText className="h-5 w-5" />
            日報が生成されました
          </span>
          {isSaved ? (
            <span className="flex items-center gap-1 rounded-full bg-green-600 px-3 py-1 text-xs font-medium text-white">
              <HiCheck className="h-4 w-4" />
              保存済み
            </span>
          ) : (
            <button
              onClick={() => onSaveReport(block.content)}
              className="flex items-center gap-1 rounded-full bg-green-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-green-700"
            >
              <HiOutlineCloudDownload className="h-4 w-4" />
              日報を保存
            </button>
          )}
        </div>
        <pre className="whitespace-pre-wrap text-sm text-zinc-800 dark:text-zinc-200">
          {block.content}
        </pre>
      </div>
    );

    lastIndex = block.endIndex;
  });

  if (lastIndex < content.length) {
    parts.push(
      <span key="text-end" className="whitespace-pre-wrap">
        {content.slice(lastIndex)}
      </span>
    );
  }

  return <>{parts}</>;
}

export function Chat({ initialMessages = [], conversationId }: ChatProps) {
  const { getIdToken } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | undefined>(conversationId);
  const [savedReports, setSavedReports] = useState<Set<string>>(new Set());
  const [saveStatus, setSaveStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (saveStatus) {
      const timer = setTimeout(() => setSaveStatus(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  const handleSaveReport = async (content: string) => {
    try {
      const token = await getIdToken();
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Failed to save report");

      setSavedReports((prev) => new Set(prev).add(content));
      setSaveStatus({ type: "success", message: "日報を保存しました！" });
    } catch (error) {
      console.error("Save report error:", error);
      setSaveStatus({
        type: "error",
        message: "日報の保存に失敗しました。もう一度お試しください。",
      });
    }
  };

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
      const token = await getIdToken();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          conversationId: currentConversationId,
        }),
      });

      if (!response.ok) throw new Error("Chat request failed");

      const data = await response.json();

      if (!currentConversationId && data.conversationId) {
        setCurrentConversationId(data.conversationId);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.answer,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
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

  return (
    <div className="flex h-full flex-col">
      {/* 保存ステータス通知 */}
      {saveStatus && (
        <div
          className={`fixed right-4 top-20 z-50 rounded-lg px-4 py-3 shadow-lg ${
            saveStatus.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {saveStatus.message}
        </div>
      )}

      {/* メッセージエリア */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center py-20">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-zinc-700 dark:text-zinc-300">
                  日報チャット
                </h2>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  今日あったことを話してください。
                  <br />
                  AIが壁打ち相手になり、日報作成をサポートします。
                </p>
                <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-500">
                  日報が生成されると、緑色のボックスで表示されます。
                  <br />
                  「日報を保存」ボタンでナレッジベースに保存できます。
                </p>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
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
                  {message.role === "assistant" ? (
                    <MessageContent
                      content={message.content}
                      onSaveReport={handleSaveReport}
                      savedReports={savedReports}
                    />
                  ) : (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  )}
                </div>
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
              placeholder="メッセージを入力..."
              disabled={isLoading}
              className={styles.chatInput}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={styles.buttonSubmit}
            >
              {isLoading ? "送信中..." : "送信"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
