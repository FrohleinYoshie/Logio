import { google } from "@ai-sdk/google";
import { embed } from "ai";

const embeddingModel = google.textEmbeddingModel("text-embedding-004");

export async function generateEmbedding(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: text,
  });

  return embedding;
}

// ベクトルをPostgreSQLのvector型に変換
export function toVectorString(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}
