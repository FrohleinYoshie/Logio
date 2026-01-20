import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { generateEmbedding, toVectorString } from "@/lib/embeddings";
import { NextResponse } from "next/server";

// 日報を保存
export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { content, title } = await request.json();

    if (!content) {
      return NextResponse.json(
        { error: "日報の内容は必須です" },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // タイトルが指定されていない場合、内容の最初の行から生成
    const generatedTitle =
      title ||
      content
        .split("\n")
        .find((line: string) => line.trim())
        ?.slice(0, 50) ||
      "無題の日報";

    // Embeddingを生成
    let embedding: number[] | null = null;
    try {
      embedding = await generateEmbedding(content);
    } catch (embeddingError) {
      console.error("Embedding generation failed:", embeddingError);
      // Embeddingの生成に失敗しても日報は保存する
    }

    // 日報を保存（embeddingがあれば一緒に保存）
    let result;
    if (embedding) {
      const vectorString = toVectorString(embedding);
      result = await sql`
        INSERT INTO reports (user_id, title, content, embedding)
        VALUES (${userId}, ${generatedTitle}, ${content}, ${vectorString}::vector)
        RETURNING id, title, created_at
      `;
    } else {
      result = await sql`
        INSERT INTO reports (user_id, title, content)
        VALUES (${userId}, ${generatedTitle}, ${content})
        RETURNING id, title, created_at
      `;
    }

    return NextResponse.json({
      message: "日報を保存しました",
      report: result.rows[0],
      embeddingGenerated: !!embedding,
    });
  } catch (error) {
    console.error("Report save error:", error);
    return NextResponse.json(
      { error: "日報の保存に失敗しました" },
      { status: 500 }
    );
  }
}

/* 日報一覧取得機能は一時的に無効化 - _archiveに関連コンポーネント移動済み
// 日報一覧を取得
export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userId = session.user.id;

    const result = await sql`
      SELECT id, title, content, created_at, updated_at
      FROM reports
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ reports: result.rows });
  } catch (error) {
    console.error("Report fetch error:", error);
    return NextResponse.json(
      { error: "日報の取得に失敗しました" },
      { status: 500 }
    );
  }
}
*/
