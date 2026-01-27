import { adminAuth } from './admin';
import { DecodedIdToken } from 'firebase-admin/auth';

/**
 * IDトークンを検証してユーザー情報を取得
 */
export async function verifyIdToken(token: string): Promise<DecodedIdToken | null> {
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * リクエストヘッダーからトークンを取得して検証
 */
export async function getAuthUser(request: Request): Promise<DecodedIdToken | null> {
  const authHeader = request.headers.get('Authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split('Bearer ')[1];
  return verifyIdToken(token);
}

/**
 * ユーザーIDを取得（認証済みの場合）
 */
export async function getAuthUserId(request: Request): Promise<string | null> {
  const user = await getAuthUser(request);
  return user?.uid ?? null;
}
