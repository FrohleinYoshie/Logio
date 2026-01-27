import { getAuthUserId } from "@/lib/firebase/auth";
import { adminDb, FieldValue } from "@/lib/firebase/admin";
import { generateEmbedding } from "@/lib/embeddings";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const userId = await getAuthUserId(request);

  if (!userId) {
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

    // クエリのembeddingを生成してベクトル検索
    let context = "";

    try {
      const queryEmbedding = await generateEmbedding(query);

      // 関連する日報を検索（全日報を対象）
      const reportsRef = adminDb.collection("reports");
      const vectorQuery = reportsRef
        .where("userId", "==", userId)
        .findNearest({
          vectorField: "embedding",
          queryVector: FieldValue.vector(queryEmbedding),
          limit: 1000,
          distanceMeasure: "COSINE",
          distanceResultField: "vectorDistance",
        });

      const snapshot = await vectorQuery.get();

      console.log(`[Knowledge Chat] Query: "${query}"`);
      console.log(`[Knowledge Chat] Found ${snapshot.docs.length} documents`);

      if (!snapshot.empty) {
        // 各ドキュメントの距離をログ出力
        snapshot.docs.forEach((doc) => {
          const data = doc.data();
          const distance = data.vectorDistance ?? 1;
          const similarity = ((1 - distance) * 100).toFixed(1);
          console.log(
            `[Knowledge Chat]   - "${data.title || "無題"}" (類似度: ${similarity}%, 距離: ${distance.toFixed(3)})`
          );
        });

        // コンテキストを構築（類似度0.3以上のみ、距離0.7以下）
        const relevantDocs = snapshot.docs.filter((doc) => {
          const distance = doc.data().vectorDistance ?? 1;
          return distance < 0.7;
        });

        console.log(
          `[Knowledge Chat] 参照対象: ${relevantDocs.length}件（距離 < 0.7）`
        );

        if (relevantDocs.length > 0) {
          context = relevantDocs
            .map((doc, i) => {
              const data = doc.data();
              return `【参考文書${i + 1}】${data.title || "無題"}\n${data.content}`;
            })
            .join("\n\n---\n\n");
        }
      } else {
        console.log("[Knowledge Chat] 日報が見つかりませんでした");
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
      model: google("gemini-2.5-flash"),
      system: systemPrompt,
      prompt: query,
    });

    return NextResponse.json({
      answer: result.text,
    });
  } catch (error) {
    console.error("Knowledge chat error:", error);
    return NextResponse.json(
      { error: "チャットに失敗しました" },
      { status: 500 }
    );
  }
}
