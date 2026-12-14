import type { ModelProvider } from "@atoms/shared";
import { ChatOpenAI } from "@langchain/openai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export interface ModelKeys {
  deepseekApiKey?: string;
  geminiApiKey?: string;
}

export function createChatModel(
  provider: ModelProvider,
  keys: ModelKeys = {},
): BaseChatModel {
  if (provider === "gemini") {
    const apiKey = keys.geminiApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY required for MODEL_PROVIDER=gemini");
    }
    return new ChatGoogleGenerativeAI({
      model: "gemini-2.0-flash",
      apiKey,
      temperature: 0.4,
    });
  }

  const apiKey = keys.deepseekApiKey || process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY required for MODEL_PROVIDER=deepseek");
  }
  return new ChatOpenAI({
    model: "deepseek-chat",
    apiKey,
    temperature: 0.4,
    configuration: {
      baseURL: "https://api.deepseek.com/v1",
    },
  });
}
