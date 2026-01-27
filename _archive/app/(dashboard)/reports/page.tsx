import { auth } from "@/lib/auth";
import { sql, type Report } from "@/lib/db";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { ReportList } from "@/components/report-list";
import { RegenerateEmbeddingsButton } from "@/components/regenerate-embeddings-button";
import { HiOutlineDocumentText } from "react-icons/hi";

export default async function ReportsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const result = await sql<Report>`
    SELECT id, title, content, created_at, updated_at
    FROM reports
    WHERE user_id = ${session.user.id}
    ORDER BY created_at DESC
  `;

  const reports = result.rows;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  日報一覧
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  保存した日報を確認できます（{reports.length}件）
                </p>
              </div>
              {reports.length > 0 && <RegenerateEmbeddingsButton />}
            </div>
          </div>

          {reports.length === 0 ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <HiOutlineDocumentText className="mx-auto h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-lg font-medium text-zinc-900 dark:text-zinc-100">
                日報がありません
              </h3>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                チャットで壁打ちして日報を作成し、保存してください。
              </p>
            </div>
          ) : (
            <ReportList reports={reports} />
          )}
        </div>
      </main>
    </div>
  );
}
