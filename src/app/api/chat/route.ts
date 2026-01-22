import { getAuthUserId } from "@/lib/firebase/auth";
import { sendChatMessage } from "@/lib/dify/client";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const userId = await getAuthUserId(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { messages, conversationId } = await request.json();

  const lastMessage = messages[messages.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }

  try {
    // Dify APIを呼び出し（会話履歴はDify側で管理）
    const difyResponse = await sendChatMessage({
      query: lastMessage.content,
      user: userId,
      conversation_id: conversationId,
    });

    return NextResponse.json({
      answer: difyResponse.answer,
      conversationId: difyResponse.conversation_id,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "チャットの処理に失敗しました" },
      { status: 500 }
    );
  }
}
