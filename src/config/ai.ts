/**
 * AI Configuration
 * Set EXPO_PUBLIC_OPENAI_API_KEY in your .env file.
 * See .env.example for the expected format.
 */
export const AI_CONFIG = {
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? "",
  MODEL: "gpt-4o-mini" as const,
  MAX_TOKENS: 512,
};
export const isAIEnabled = (): boolean =>
  AI_CONFIG.OPENAI_API_KEY.length > 10 &&
  !AI_CONFIG.OPENAI_API_KEY.startsWith("sk-your");
