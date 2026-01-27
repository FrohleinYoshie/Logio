// ============================================
// チャット関連の型定義
// ============================================

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  // sources?: Source[];
}

// export interface Source {
//   id: number;
//   title: string;
//   similarity: number;
// }

// ============================================
// 検索関連の型定義
// ============================================

export interface SearchResult {
  id: string;
  title: string;
  content: string;
  created_at?: Date | string;
  similarity: number;
}
