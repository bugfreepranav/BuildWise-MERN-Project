import type { BudgetAdvisory } from "../../../shared/advisor.js";
import type { EstimateResult } from "../../../shared/estimator.js";
import { getEnv } from "../config/env.js";

/**
 * Optionally enriches a deterministic BOQ advisory with a concise LLM narrative.
 * Always falls back to null if GEMINI_API_KEY is unset or the upstream API fails.
 */
export async function generateAdvisorNarrative(params: {
  brief?: string;
  estimate: EstimateResult;
  advisory: BudgetAdvisory;
}): Promise<string | null> {
  const env = getEnv();
  if (!env.GEMINI_API_KEY) {
    return null;
  }

  const prompt = [
    "You are BuildWise's construction planning advisor.",
    "Summarize the following deterministic BOQ analysis in 3 concise bullet points.",
    "STRICT RULE: Only cite numbers provided below; never invent prices or rates.",
    params.brief ? `User brief: ${params.brief}` : "",
    `Summary: ${params.advisory.summary}`,
    `Top drivers: ${params.advisory.topDrivers.join("; ")}`,
    params.advisory.targetBudgetInr
      ? `Target budget: INR ${params.advisory.targetBudgetInr} (${params.advisory.budgetStatus})`
      : "",
    params.advisory.recommendations.length > 0
      ? `Verified scenarios: ${params.advisory.recommendations
          .map((r) => `${r.title} => INR ${r.estimatedTotal}`)
          .join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      env.GEMINI_MODEL
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 260,
        },
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      if (env.NODE_ENV !== "test") {
        console.warn(`Advisor LLM fallback: upstream HTTP ${response.status}`);
      }
      return null;
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch (err) {
    if (env.NODE_ENV !== "test") {
      const reason = err instanceof Error ? err.name : "unknown_error";
      console.warn(`Advisor LLM fallback: ${reason}`);
    }
    return null;
  }
}
