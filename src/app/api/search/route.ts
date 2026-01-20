import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { generateEmbedding, toVectorString } from "@/lib/embeddings";
import { NextResponse } from "next/server";
import type { SearchResult } from "@/types";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { query, limit = 5 } = await request.json();

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "検索クエリは必須です" },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // クエリのembeddingを生成
    const queryEmbedding = await generateEmbedding(query);
    const vectorString = toVectorString(queryEmbedding);

    // コサイン類似度でベクトル検索
    // 1 - (embedding <=> query_embedding) で類似度を計算（<=>はコサイン距離）
    const result = await sql<SearchResult>`
      SELECT
        id,
        title,
        content,
        created_at,
        1 - (embedding <=> ${vectorString}::vector) as similarity
      FROM reports
      WHERE user_id = ${userId}
        AND embedding IS NOT NULL
      ORDER BY embedding <=> ${vectorString}::vector
      LIMIT ${limit}
    `;

    return NextResponse.json({
      results: result.rows,
      query,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "検索に失敗しました" },
      { status: 500 }
    );
  }
}
