// Dify API Client (Blocking Mode)

interface DifyChatRequest {
  query: string;
  user: string;
  conversation_id?: string;
  inputs?: Record<string, string>;
}

interface DifyChatResponse {
  message_id: string;
  conversation_id: string;
  answer: string;
  created_at: number;
  metadata?: {
    usage?: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
    };
  };
}

const DIFY_API_URL = process.env.DIFY_API_URL || "https://api.dify.ai/v1";
const DIFY_API_KEY = process.env.DIFY_API_KEY || "";

export async function sendChatMessage(
  request: DifyChatRequest
): Promise<DifyChatResponse> {
  const response = await fetch(`${DIFY_API_URL}/chat-messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${DIFY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: request.query,
      user: request.user,
      inputs: request.inputs || {},
      response_mode: "blocking",
      ...(request.conversation_id ? { conversation_id: request.conversation_id } : {}),
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Dify API error: ${response.status} - ${error}`);
  }

  return response.json();
}
