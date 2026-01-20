# Logio（ロジオ）開発用
(これはmainブランチにマージする前のブランチです。)

対話で思考を整理し、自動でナレッジを蓄積する日報作成システム。

AIとの壁打ちチャットで日報を作成し、保存した日報をベクトル検索で活用できるナレッジベースシステムです。

## 主な機能

### 1. 壁打ちチャット（Dify連携）
- AIチャットボットとの対話で日報作成をサポート
- 会話履歴はDify側で自動管理

### 2. 日報自動検出・保存
- AIが生成した ` ```markdown ``` ` ブロックを自動検出
- ワンクリックで日報として保存
- ユーザーごとに独立したデータ管理

### 3. ナレッジベース検索（RAG）
- 保存した日報をベクトル検索
- 自然言語で質問 → 関連する日報を基に回答を生成
- NotebookLM風のインターフェース

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| **フレームワーク** | Next.js 16.1.2 (App Router) |
| **UI** | React 19.2.3 + React Compiler |
| **スタイリング** | Tailwind CSS 4 |
| **アイコン** | react-icons (HeroIcons, Ant Design Icons) |
| **言語** | TypeScript (Strict mode) |
| **データベース** | Vercel Postgres (Neon) |
| **ベクトル検索** | pgvector (768次元、HNSW) |
| **認証** | NextAuth.js v5 (JWT) |
| **AI/チャット** | Dify API (ブロッキングモード) |
| **Embeddings** | Google text-embedding-004 |
| **RAG** | Google Gemini 2.5 Flash Lite |

## セットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd logio
npm install
```

### 2. 環境変数の設定

`.env.local` ファイルを作成し、以下の環境変数を設定：

```bash
# Database (Vercel Postgres)
POSTGRES_URL=
POSTGRES_PRISMA_URL=
POSTGRES_URL_NO_SSL=
POSTGRES_URL_NON_POOLING=
POSTGRES_USER=
POSTGRES_HOST=
POSTGRES_PASSWORD=
POSTGRES_DATABASE=

# NextAuth.js
AUTH_SECRET=your-secret-key

# Dify API
DIFY_API_URL=https://api.dify.ai/v1
DIFY_API_KEY=your-dify-api-key

# Google AI (Embeddings & RAG)
GOOGLE_GENERATIVE_AI_API_KEY=your-google-ai-key
```

### 3. データベースのセットアップ

Vercel Postgres の Query タブで `schema.sql` の内容を実行：

```sql
-- pgvector拡張を有効化
CREATE EXTENSION IF NOT EXISTS vector;

-- テーブル作成
-- (schema.sql の内容をコピー＆ペースト)
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアクセス可能です。

## 使い方

### 1. ユーザー登録・ログイン
- `/register` でアカウント作成
- `/login` でログイン

### 2. 壁打ちチャット
- `/chat` でAIとチャット
- 今日の出来事や課題を話すと、AIが日報形式にまとめてくれます
- ```` ```markdown ```` ブロックが表示されたら「日報を保存」ボタンで保存

### 3. 日報管理
- `/reports` で保存した日報の一覧を確認
- 個別の日報を閲覧・削除可能
- 「検索用インデックスを再構築」ボタンでEmbeddingを再生成

### 4. ナレッジベース検索
- `/search` で過去の日報を検索
- 自然言語で質問すると、関連する日報を参照して回答を生成

## API エンドポイント

| エンドポイント | メソッド | 説明 |
|--------------|---------|------|
| `/api/auth/*` | - | NextAuth認証 |
| `/api/register` | POST | ユーザー登録 |
| `/api/chat` | POST | Difyチャット |
| `/api/reports` | GET/POST | 日報一覧取得・作成 |
| `/api/reports/[id]` | GET/DELETE | 日報詳細取得・削除 |
| `/api/reports/regenerate-embeddings` | POST | Embedding再生成 |
| `/api/search` | POST | ベクトル検索 |
| `/api/knowledge-chat` | POST | RAGチャット |

## プロジェクト構成

```
src/
├── app/
│   ├── (auth)/                    # 認証ページ（login, register）
│   │   ├── layout.tsx             # 認証済みユーザーをリダイレクト
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/               # ダッシュボード（chat, reports, search）
│   │   ├── layout.tsx             # 未認証ユーザーをリダイレクト
│   │   ├── chat/page.tsx
│   │   ├── reports/page.tsx
│   │   └── search/page.tsx
│   ├── api/                       # APIルート
│   │   ├── auth/[...nextauth]/
│   │   ├── register/
│   │   ├── chat/
│   │   ├── reports/
│   │   │   ├── route.ts
│   │   │   ├── [id]/route.ts
│   │   │   └── regenerate-embeddings/route.ts
│   │   ├── search/
│   │   └── knowledge-chat/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── chat.tsx                   # Dify壁打ちチャット
│   ├── knowledge-chat.tsx         # RAGチャット
│   ├── search-interface.tsx       # 検索UI
│   ├── report-list.tsx            # 日報一覧
│   ├── regenerate-embeddings-button.tsx
│   ├── header.tsx
│   └── providers.tsx
├── lib/
│   ├── auth.ts                    # NextAuth設定
│   ├── db/index.ts                # データベース接続
│   ├── dify/client.ts             # Dify APIクライアント
│   ├── embeddings.ts              # Embedding生成
│   └── styles.ts                  # 共通CSSクラス定数
├── middleware.ts                  # 認証ミドルウェア
└── types/
    ├── index.ts                   # 共通型定義
    └── next-auth.d.ts             # NextAuth型拡張
```

## 開発コマンド

```bash
# 開発サーバー
npm run dev

# 本番ビルド
npm run build

# 本番サーバー
npm start

# リント
npm run lint
```

## アーキテクチャ

### API設計
- **Dify Chat**: ブロッキングモード（`response_mode: "blocking"`）でシンプルなJSON応答
- **Knowledge Chat**: Vercel AI SDK `generateText()` でブロッキング応答
- **会話履歴**: Dify側で管理（クライアントは `conversation_id` を保持するのみ）

### ベクトル検索
- 日報保存時にGoogle text-embedding-004でベクトル化（768次元）
- pgvectorのHNSWインデックスでコサイン類似度検索
- 類似度0.3以上のドキュメントをRAGのコンテキストとして使用

### セキュリティ
- 全APIで認証チェック
- ユーザーIDによるデータ分離
- パスワードはbcryptでハッシュ化

### コードスタイル
- 共通CSSクラスは `lib/styles.ts` に定数化
- アイコンは `react-icons` パッケージを使用
- React Compiler有効（useMemo/useCallback不要）

## ライセンス

Private
