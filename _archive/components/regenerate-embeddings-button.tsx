"use client";

import { useState } from "react";
import { HiOutlineRefresh } from "react-icons/hi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

export function RegenerateEmbeddingsButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleRegenerate = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/reports/regenerate-embeddings", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "再生成に失敗しました");
      }

      setResult({
        type: "success",
        message: data.message,
      });
    } catch (error) {
      setResult({
        type: "error",
        message: error instanceof Error ? error.message : "エラーが発生しました",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={handleRegenerate}
        disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
      >
        {isLoading ? (
          <>
            <AiOutlineLoading3Quarters className="h-4 w-4 animate-spin" />
            処理中...
          </>
        ) : (
          <>
            <HiOutlineRefresh className="h-4 w-4" />
            検索用インデックスを再構築
          </>
        )}
      </button>

      {result && (
        <span
          className={`text-sm ${
            result.type === "success"
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {result.message}
        </span>
      )}
    </div>
  );
}
