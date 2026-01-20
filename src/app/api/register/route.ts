import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql, type User } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "メールアドレスとパスワードは必須です" },
        { status: 400 }
      );
    }

    // メールアドレスの重複チェック
    const existingResult = await sql<User>`
      SELECT id FROM users WHERE email = ${email} LIMIT 1
    `;

    if (existingResult.rows.length > 0) {
      return NextResponse.json(
        { error: "このメールアドレスは既に登録されています" },
        { status: 400 }
      );
    }

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(password, 12);

    // UUIDを生成
    const id = crypto.randomUUID();

    // ユーザーを作成
    const result = await sql<User>`
      INSERT INTO users (id, email, password, name)
      VALUES (${id}, ${email}, ${hashedPassword}, ${name || null})
      RETURNING id, email, name
    `;

    const newUser = result.rows[0];

    return NextResponse.json(
      {
        message: "ユーザー登録が完了しました",
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "ユーザー登録に失敗しました" },
      { status: 500 }
    );
  }
}
