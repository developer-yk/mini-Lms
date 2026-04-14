import { AI_CONFIG, isAIEnabled } from "@/config/ai";
import { Course } from "@/types";
import OpenAI from "openai";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      apiKey: AI_CONFIG.OPENAI_API_KEY,
      dangerouslyAllowBrowser: true, // Required for React Native
    });
  }
  return _client;
}

/**
 * Build a compact course summary for the AI prompt (avoids token bloat)
 */
function summarizeCourse(c: Course): string {
  return `[id:${c.id}] "${c.title}" — ${c.description?.slice(0, 100) ?? ""} (level: ${c.level ?? "any"}, rating: ${c.rating})`;
}

export const aiService = {
  /**
   * Smart search: re-ranks the filtered courses using AI.
   * Returns the top N course IDs ordered by relevance to the query.
   */
  async smartSearch(
    query: string,
    courses: Course[],
    topN = 10,
  ): Promise<string[]> {
    if (!isAIEnabled() || courses.length === 0 || !query.trim()) return [];

    const catalog = courses.map(summarizeCourse).join("\n");
    const prompt = `You are a course-search assistant. Given the query below and a course catalog, return the IDs of the most relevant courses ordered by relevance. Output ONLY a JSON array of IDs (strings), no explanation.

Query: "${query}"

Catalog:
${catalog}

Return at most ${topN} IDs as a JSON array, e.g. ["1","2","3"].`;

    try {
      const response = await getClient().chat.completions.create({
        model: AI_CONFIG.MODEL,
        max_tokens: AI_CONFIG.MAX_TOKENS,
        temperature: 0.2,
        messages: [{ role: "user", content: prompt }],
      });

      const content = response.choices[0]?.message?.content ?? "[]";
      const ids: string[] = JSON.parse(content);
      return Array.isArray(ids) ? ids.map(String) : [];
    } catch {
      return [];
    }
  },

  /**
   * Course recommendations based on the user's bookmarked & enrolled courses.
   * Returns up to 5 course IDs from the catalog the user hasn't interacted with.
   */
  async getRecommendations(
    allCourses: Course[],
    bookmarkedIds: string[],
    enrolledIds: string[],
    topN = 5,
  ): Promise<{ id: string; reason: string }[]> {
    if (!isAIEnabled() || allCourses.length === 0) return [];

    const seenIds = new Set([...bookmarkedIds, ...enrolledIds]);
    const unseenCourses = allCourses.filter((c) => !seenIds.has(c.id));
    if (unseenCourses.length === 0) return [];

    const seenCourses = allCourses.filter((c) => seenIds.has(c.id));
    const seenSummary =
      seenCourses.length > 0
        ? seenCourses.map(summarizeCourse).join("\n")
        : "None yet";
    const unseenCatalog = unseenCourses.map(summarizeCourse).join("\n");

    const prompt = `You are a personalized learning assistant. Based on the courses a user has bookmarked or enrolled in, recommend up to ${topN} courses from the unseen catalog.

User's courses:
${seenSummary}

Unseen catalog:
${unseenCatalog}

Return ONLY a JSON array of objects with "id" (string) and "reason" (1 short sentence why it's recommended). Example:
[{"id":"5","reason":"Builds on your interest in web development."}]
Output nothing else.`;

    try {
      const response = await getClient().chat.completions.create({
        model: AI_CONFIG.MODEL,
        max_tokens: AI_CONFIG.MAX_TOKENS,
        temperature: 0.5,
        messages: [{ role: "user", content: prompt }],
      });

      const content = response.choices[0]?.message?.content ?? "[]";
      const recs: { id: string; reason: string }[] = JSON.parse(content);
      return Array.isArray(recs) ? recs.slice(0, topN) : [];
    } catch {
      return [];
    }
  },
};
