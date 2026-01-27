import { getAuthUserId } from "@/lib/firebase/auth";
import { adminDb, FieldValue } from "@/lib/firebase/admin";
import { generateEmbedding } from "@/lib/embeddings";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const userId = await getAuthUserId(request);

  if (!userId) {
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

    // クエリのembeddingを生成
    const queryEmbedding = await generateEmbedding(query);

    // Firestoreのベクトル検索（findNearest）
    const reportsRef = adminDb.collection("reports");
    const vectorQuery = reportsRef
      .where("userId", "==", userId)
      .findNearest({
        vectorField: "embedding",
        queryVector: FieldValue.vector(queryEmbedding),
        limit: limit,
        distanceMeasure: "COSINE",
        distanceResultField: "vectorDistance",
      });

    const snapshot = await vectorQuery.get();

    const results = snapshot.docs.map((doc) => {
      const data = doc.data();
      // コサイン距離からコサイン類似度に変換（1 - distance）
      const distance = data.vectorDistance ?? 0;
      return {
        id: doc.id,
        title: data.title,
        content: data.content,
        created_at: data.createdAt?.toDate?.()?.toISOString() || null,
        similarity: 1 - distance,
      };
    });

    return NextResponse.json({
      results,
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
