import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { generateEmbedding, toVectorString } from "@/lib/embeddings";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";
import type { SearchResult } from "@/types";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { query } = await request.json();

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "クエリは必須です" },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // クエリのembeddingを生成してベクトル検索
    let context = "";
    // let sources: { id: number; title: string; similarity: number }[] = [];

    try {
      const queryEmbedding = await generateEmbedding(query);
      const vectorString = toVectorString(queryEmbedding);

      // 関連する日報を検索（上位3件）
      const searchResult = await sql<SearchResult>`
        SELECT
          id,
          title,
          content,
          1 - (embedding <=> ${vectorString}::vector) as similarity
        FROM reports
        WHERE user_id = ${userId}
          AND embedding IS NOT NULL
        ORDER BY embedding <=> ${vectorString}::vector
        LIMIT 3
      `;

      if (searchResult.rows.length > 0) {
        // コンテキストを構築（類似度0.3以上のみ）
        const relevantDocs = searchResult.rows.filter(r => r.similarity > 0.3);

        if (relevantDocs.length > 0) {
          context = relevantDocs
            .map((doc, i) => `【参考文書${i + 1}】${doc.title || "無題"}\n${doc.content}`)
            .join("\n\n---\n\n");

          // sources = relevantDocs.map(doc => ({
          //   id: doc.id,
          //   title: doc.title || "無題",
          //   similarity: doc.similarity,
          // }));
        }
      }
    } catch (embeddingError) {
      console.error("Embedding/search error:", embeddingError);
    }

    // Gemini APIでRAG応答を生成（ブロッキングモード）
    const systemPrompt = context
      ? `あなたはナレッジベースアシスタントです。以下の参考文書を基に、ユーザーの質問に回答してください。
参考文書に関連する情報がある場合はそれを活用し、ない場合は「関連する情報が見つかりませんでした」と回答してください。
回答は簡潔かつ具体的にしてください。

【参考文書】
${context}`
      : `あなたはナレッジベースアシスタントです。ナレッジベースに関連する情報が見つかりませんでした。
ユーザーに「関連する日報が見つかりませんでした。先に日報を保存してください。」と伝えてください。`;

    const result = await generateText({
      model: google("gemini-2.5-flash-lite"),
      system: systemPrompt,
      prompt: query,
    });

    return NextResponse.json({
      answer: result.text,
      // sources,
    });
  } catch (error) {
    console.error("Knowledge chat error:", error);
    return NextResponse.json(
      { error: "チャットに失敗しました" },
      { status: 500 }
    );
  }
}
