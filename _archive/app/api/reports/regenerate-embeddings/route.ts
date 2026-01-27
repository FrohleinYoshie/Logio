import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { generateEmbedding, toVectorString } from "@/lib/embeddings";
import { NextResponse } from "next/server";

interface ReportRow {
  id: number;
  content: string;
  embedding: unknown;
}

export async function POST() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId = session.user.id;

    // embeddingがnullのレポートを取得
    const reportsWithoutEmbedding = await sql<ReportRow>`
      SELECT id, content
      FROM reports
      WHERE user_id = ${userId}
        AND embedding IS NULL
    `;

    if (reportsWithoutEmbedding.rows.length === 0) {
      return NextResponse.json({
        message: "すべてのレポートにembeddingが存在します",
        updated: 0,
      });
    }

    let updated = 0;
    const errors: string[] = [];

    for (const report of reportsWithoutEmbedding.rows) {
      try {
        const embedding = await generateEmbedding(report.content);
        const vectorString = toVectorString(embedding);

        await sql`
          UPDATE reports
          SET embedding = ${vectorString}::vector
          WHERE id = ${report.id}
        `;

        updated++;
      } catch (error) {
        errors.push(`Report ${report.id}: ${error}`);
      }
    }

    return NextResponse.json({
      message: `${updated}件のレポートにembeddingを生成しました`,
      updated,
      total: reportsWithoutEmbedding.rows.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("Regenerate embeddings error:", error);
    return NextResponse.json(
      { error: "Embedding再生成に失敗しました" },
      { status: 500 }
    );
  }
}
