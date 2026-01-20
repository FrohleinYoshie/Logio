-- ============================================
-- Logio（ロジオ）データベーススキーマ
-- 対話で思考を整理し、自動でナレッジを蓄積する日報作成システム
--
-- 実行環境: Vercel Postgres (Neon powered)
-- ============================================

-- ============================================
-- Step 1: pgvector拡張を有効化
-- ベクトル検索に必要（最初に実行）
-- ============================================
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================
-- Step 2: テーブル作成
-- ============================================

-- Users テーブル（ユーザー情報）
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),  -- bcryptでハッシュ化されたパスワード
  image TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Conversations テーブル（チャット会話）
-- 注: 現在はDify側で会話履歴を管理しているため、このテーブルは将来の拡張用
CREATE TABLE IF NOT EXISTS conversations (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  dify_conversation_id VARCHAR(255),  -- Dify側の会話ID
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages テーブル（チャットメッセージ）
-- 注: 現在はDify側で会話履歴を管理しているため、このテーブルは将来の拡張用
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,  -- 'user' or 'assistant'
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Reports テーブル（日報・ナレッジベース）
-- embeddingカラム: Google text-embedding-004 (768次元) によるベクトル表現
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  content TEXT NOT NULL,
  embedding VECTOR(768),  -- ベクトル検索用（pgvector）
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Step 3: インデックス作成
-- ============================================

-- 通常のインデックス（検索高速化）
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);

-- ベクトル検索用HNSWインデックス（コサイン類似度）
-- 注: HNSWは高速な近似最近傍探索アルゴリズム
CREATE INDEX IF NOT EXISTS idx_reports_embedding ON reports
  USING hnsw (embedding vector_cosine_ops);

-- ============================================
-- 使用方法
-- ============================================
-- 1. Vercel Postgres の Storage タブでデータベースを作成
-- 2. Query タブでこのファイルの内容を全て実行
-- 3. 環境変数（POSTGRES_URL等）をプロジェクトに設定
--
-- ベクトル検索クエリ例:
-- SELECT id, title, content,
--   1 - (embedding <=> '[...]'::vector) as similarity
-- FROM reports
-- WHERE user_id = 'xxx' AND embedding IS NOT NULL
-- ORDER BY embedding <=> '[...]'::vector
-- LIMIT 5;
-- ============================================
