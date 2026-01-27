"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // 未ログインの場合はログインページへリダイレクト
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // ローディング中または未認証の場合はコンテンツを表示しない
  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-zinc-600 dark:text-zinc-400">読み込み中...</div>
      </div>
    );
  }

  return <>{children}</>;
}

{/* 
  1. アイラの説明を工夫する。最初の方。←重要！！
  2. 最初に挙げた課題を再度最後にどう解決したのかを説明する。
  3. ペアプログラミング要素
  4. スライド4の右側に変更
  5. 技術構成の部分はデータの集め方について情報のランクを上げる。
  6. ユーザーが考えながらサービスを作り上げたことが有効性の検証を行う目的として回答する。〜の有効性の検証のためにとスライドに入れてもいい
  7. 既存AI学習サービスとの比較をできる様にする。スライド既存サービスとの比較
  8. 初心者には工夫が必要。治験とも言える。ある程度の基礎がある学習....ここは強めに言ってもいい気がする。
  */}