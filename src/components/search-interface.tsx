"use client";

import { useState } from "react";
import type { SearchResult } from "@/types";
import { HiOutlineSearch, HiOutlineEmojiSad, HiChevronDown, HiOutlineSearchCircle } from "react-icons/hi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { styles } from "@/lib/styles";
import { useAuth } from "@/contexts/auth-context";

function formatDate(date: Date | string | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatSimilarity(similarity: number): string {
  return `${Math.round(similarity * 100)}%`;
}

export function SearchInterface() {
  const { getIdToken } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const token = await getIdToken();
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: query.trim(), limit: 10 }),
      });

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* 検索フォーム */}
      <form onSubmit={handleSearch}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="質問を入力してください（例：レベル上げについて教えて）"
              disabled={isLoading}
              className="w-full rounded-lg border border-zinc-300 py-3 pl-10 pr-4 text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-zinc-900"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <AiOutlineLoading3Quarters className="h-5 w-5 animate-spin" />
                検索中
              </span>
            ) : (
              "検索"
            )}
          </button>
        </div>
      </form>

      {/* 検索結果 */}
      {hasSearched && (
        <div>
          {results.length === 0 ? (
            <div className={`${styles.card} p-8 text-center`}>
              <HiOutlineEmojiSad className="mx-auto h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-lg font-medium text-zinc-900 dark:text-zinc-100">
                結果が見つかりませんでした
              </h3>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                別のキーワードで検索してみてください。
                <br />
                または、日報を保存してナレッジベースを増やしてください。
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {results.length}件の関連する日報が見つかりました
              </p>
              {results.map((result) => (
                <div
                  key={result.id}
                  className={styles.card}
                >
                  <div
                    className="flex cursor-pointer items-center justify-between p-4"
                    onClick={() => toggleExpand(result.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                          {result.title || "無題の日報"}
                        </h3>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                          関連度 {formatSimilarity(result.similarity)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        {formatDate(result.created_at)}
                      </p>
                    </div>
                    <HiChevronDown
                      className={`h-5 w-5 text-zinc-400 transition-transform ${
                        expandedId === result.id ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  {expandedId === result.id && (
                    <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                      <pre className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                        {result.content}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 初期状態 */}
      {!hasSearched && (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
          <HiOutlineSearchCircle className="mx-auto h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-medium text-zinc-700 dark:text-zinc-300">
            ナレッジベースを検索
          </h3>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            過去の日報から関連情報を探します。
            <br />
            自然言語で質問を入力してください。
          </p>
        </div>
      )}
    </div>
  );
}
