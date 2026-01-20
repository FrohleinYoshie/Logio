import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // 既にログインしている場合はチャットページへリダイレクト
  if (session?.user) {
    redirect("/chat");
  }

  return <>{children}</>;
}
