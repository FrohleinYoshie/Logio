"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

export function Header() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/login";
  };

  return (
    <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link
            href="/chat"
            className="text-xl font-semibold text-zinc-900 dark:text-zinc-100"
          >
            日報チャット
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              href="/chat"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              チャット
            </Link>
{/* 日報一覧機能は一時的に無効化 - _archiveに移動済み
            <Link
              href="/reports"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              日報一覧
            </Link>
*/}

            <Link
              href="/search"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              検索
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          {user?.email && (
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {user.email}
            </span>
          )}
          <button
            onClick={handleSignOut}
            className="rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            ログアウト
          </button>
        </div>
      </div>
    </header>
  );
}
