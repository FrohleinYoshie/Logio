import { getAuthUserId } from "@/lib/firebase/auth";
import { adminDb, FieldValue } from "@/lib/firebase/admin";
import { generateEmbedding } from "@/lib/embeddings";
import { NextResponse } from "next/server";

// 日報を保存
export async function POST(request: Request) {
  const userId = await getAuthUserId(request);

  if (!userId) {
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

    // Firestoreに日報を保存
    const reportData: {
      userId: string;
      title: string;
      content: string;
      embedding?: FirebaseFirestore.VectorValue;
      createdAt: FirebaseFirestore.FieldValue;
      updatedAt: FirebaseFirestore.FieldValue;
    } = {
      userId,
      title: generatedTitle,
      content,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    // embeddingがある場合はVectorValueとして保存
    if (embedding) {
      reportData.embedding = FieldValue.vector(embedding);
    }

    const docRef = await adminDb.collection("reports").add(reportData);

    return NextResponse.json({
      message: "日報を保存しました",
      report: {
        id: docRef.id,
        title: generatedTitle,
        createdAt: new Date().toISOString(),
      },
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
export async function GET(request: Request) {
  const userId = await getAuthUserId(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const snapshot = await adminDb
      .collection("reports")
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .get();

    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
      updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || null,
    }));

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Report fetch error:", error);
    return NextResponse.json(
      { error: "日報の取得に失敗しました" },
      { status: 500 }
    );
  }
}
*/


