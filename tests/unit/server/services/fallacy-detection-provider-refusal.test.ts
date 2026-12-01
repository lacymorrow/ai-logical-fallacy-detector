import { describe, expect, it, vi } from "vitest";

// Regression (LAC-8211): an OpenAI account with no credits made the analyze
// endpoint answer 500 (an HTML error page on the streaming path).
vi.mock("openai", () => ({
  default: class {
    chat = {
      completions: {
        create: () =>
          Promise.reject(
            Object.assign(new Error("You have no credits remaining."), { status: 429 })
          ),
      },
    };
  },
}));
vi.mock("@/env", () => ({ env: { OPENAI_API_KEY: "test-key" } }));
vi.mock("@/server/services/cache-service", () => ({
  cacheService: {
    getCachedAnalysis: vi.fn().mockResolvedValue(null),
    cacheAnalysis: vi.fn(),
  },
}));

describe("analyze route when the AI provider refuses the request", () => {
  it.each([false, true])("answers 503, not 500 (stream: %s)", async (stream) => {
    const { POST } = await import("@/app/api/analyze-fallacies/route");
    const response = (await POST(
      new Request("http://localhost/api/analyze-fallacies", {
        method: "POST",
        body: JSON.stringify({ text: "Everyone believes it.", stream, skipCache: true }),
      })
    )) as unknown as { body: unknown; init?: { status: number } };

    expect(response.init?.status).toBe(503);
    expect(response.body).toEqual({ error: "Analysis is temporarily unavailable" });
  });
});
