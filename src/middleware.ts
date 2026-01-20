import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

// 保護されたルート
const protectedRoutes = ["/chat", "/reports", "/search"];
// 認証済みユーザーがアクセスできないルート（ログインページなど）
const authRoutes = ["/login", "/register"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isProtectedRoute = protectedRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) =>
    nextUrl.pathname.startsWith(route)
  );

  // 保護されたルートへの未認証アクセス → ログインページへリダイレクト
  if (isProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // 認証済みユーザーがログイン・登録ページにアクセス → チャットページへリダイレクト
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/chat", nextUrl));
  }

  // ルート（/）へのアクセス
  if (nextUrl.pathname === "/") {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/chat", nextUrl));
    }
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // 静的ファイルとAPIルートを除外
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|_next).*)",
  ],
};
