import { sql } from "@vercel/postgres";

export { sql };

// ============================================
// 型定義
// ============================================

export interface User {
  id: string;
  name: string | null;
  email: string;
  password: string | null;
  image: string | null;
  created_at: Date;
}

export interface Report {
  id: number;
  user_id: string;
  title: string | null;
  content: string;
  embedding: number[] | null; // pgvector
  created_at: Date;
  updated_at: Date;
}
