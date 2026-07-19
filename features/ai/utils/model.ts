import { createOpenAI } from "@ai-sdk/openai";

export const DEFAULT_CHAT_MODEL = "openai/gpt-4o-mini";

export const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: "https://openrouter.ai/api/v1",
});

export function getChatModel(modelId?: string | null) {
  return openrouter(modelId ?? DEFAULT_CHAT_MODEL);
}