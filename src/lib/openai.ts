type OpenRouterMessagePart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string | OpenRouterMessagePart[];
};

type JsonSchema = {
  name: string;
  strict: boolean;
  schema: Record<string, unknown>;
};

export type OpenRouterTask =
  | "atsAnalysis"
  | "gapAnalysis"
  | "resumeIntelligence"
  | "careerCopilot"
  | "roadmapGeneration"
  | "interviewQuestions"
  | "fallback";

type CallOptions = {
  task?: OpenRouterTask;
  fallbackTask?: OpenRouterTask;
  model?: string;
  disableReasoning?: boolean;
  system?: string;
};

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

/**
 * Free OpenRouter models (pricing 0/0), verified with live structured-output and text probes.
 * Free capacity is shared and rate limited, so every task carries an ordered failover chain
 * rather than a single model. Availability changes often: override per task through the
 * OPENROUTER_*_MODEL variables (a comma-separated list is accepted) when a model is retired.
 */
const FREE_MODELS = {
  /** 1M context, vision, strict JSON schema. Best all-round free model for structured work. */
  superVl: "nvidia/nemotron-3.5-super-vl:free",
  /** Frontier-scale reasoning. Slower, no response_format support, so keep it off JSON-schema tasks. */
  ultra: "nvidia/nemotron-3-ultra-550b-a55b:free",
  /** Small, fast multimodal reasoning model with JSON support. */
  omni: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  /** Strong writing and instruction following, vision and JSON. Often saturated, so not first in line. */
  gemma: "google/gemma-4-31b-it:free",
  /** Large non-reasoning MoE with structured outputs, fast when available. */
  ernie: "baidu/ernie-5.5-flash-preview:free",
  /** OpenRouter's own router across whatever free models are currently healthy. Last resort. */
  router: "openrouter/free",
} as const;

/** Structured / extraction work: needs response_format and (for parsing) vision. */
const STRUCTURED_CHAIN = [FREE_MODELS.superVl, FREE_MODELS.omni, FREE_MODELS.gemma, FREE_MODELS.ernie, FREE_MODELS.router];
/** Long-form reasoning: roadmap and interview prep, where depth beats speed. */
const REASONING_CHAIN = [FREE_MODELS.ultra, FREE_MODELS.superVl, FREE_MODELS.gemma, FREE_MODELS.omni, FREE_MODELS.router];
/** Interactive writing (summaries, bullets, copilot): latency matters, so the fast model leads and Ultra backs it up. */
const COPILOT_CHAIN = [FREE_MODELS.superVl, FREE_MODELS.ultra, FREE_MODELS.gemma, FREE_MODELS.omni, FREE_MODELS.router];
/** Cheap catch-all used when a call names no task. */
const GENERAL_CHAIN = [FREE_MODELS.superVl, FREE_MODELS.gemma, FREE_MODELS.omni, FREE_MODELS.router];

function readEnvList(...names: string[]): string[] {
  for (const name of names) {
    const raw = process.env[name]?.trim();
    if (raw) {
      return raw
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function uniq(models: string[]): string[] {
  return Array.from(new Set(models.filter(Boolean)));
}

function resolveTaskChain(task?: OpenRouterTask, kind: "text" | "image" | "json" = "text"): string[] {
  switch (task) {
    case "atsAnalysis":
      return uniq([...readEnvList("OPENROUTER_ATS_MODEL"), ...STRUCTURED_CHAIN]);
    case "gapAnalysis":
      return uniq([...readEnvList("OPENROUTER_GAP_ANALYSIS_MODEL", "OPENROUTER_ATS_MODEL"), ...STRUCTURED_CHAIN]);
    case "resumeIntelligence":
      return uniq([...readEnvList("OPENROUTER_RESUME_INTELLIGENCE_MODEL", "OPENROUTER_ATS_MODEL"), ...STRUCTURED_CHAIN]);
    case "careerCopilot":
      return uniq([...readEnvList("OPENROUTER_CAREER_COPILOT_MODEL"), ...COPILOT_CHAIN]);
    case "roadmapGeneration":
      return uniq([...readEnvList("OPENROUTER_ROADMAP_MODEL", "OPENROUTER_CAREER_COPILOT_MODEL"), ...REASONING_CHAIN]);
    case "interviewQuestions":
      return uniq([...readEnvList("OPENROUTER_INTERVIEW_MODEL", "OPENROUTER_CAREER_COPILOT_MODEL"), ...REASONING_CHAIN]);
    case "fallback":
      return uniq([...readEnvList("OPENROUTER_FALLBACK_MODEL"), ...GENERAL_CHAIN]);
    default:
      break;
  }

  if (kind === "image") return uniq([...readEnvList("OPENROUTER_IMAGE_MODEL"), ...STRUCTURED_CHAIN]);
  if (kind === "json") return uniq([...readEnvList("OPENROUTER_JSON_MODEL"), ...STRUCTURED_CHAIN]);
  return uniq([...readEnvList("OPENROUTER_TEXT_MODEL", "OPENROUTER_MODEL"), ...GENERAL_CHAIN]);
}

function getApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) {
    throw new Error("OPENROUTER_API_KEY is not set in .env.local");
  }
  return key;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json();
    return (
      payload?.error?.metadata?.raw ||
      payload?.error?.message ||
      payload?.error?.details ||
      payload?.message ||
      (typeof payload?.error === "string" ? payload.error : "") ||
      JSON.stringify(payload)
    );
  } catch {
    return `status ${response.status}`;
  }
}

async function decodeOpenRouterContent(response: Response): Promise<string> {
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: unknown } }>;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "object" && part !== null && "text" in part ? String((part as { text?: string }).text ?? "") : ""))
      .join("")
      .trim();
  }

  return "";
}

/** Whether a failure on one model is worth answering with the next model in the chain. */
function isRecoverable(status: number, message: string): boolean {
  if (status === 408 || status === 409 || status === 429 || status >= 500) return true;
  if (status === 400 || status === 402 || status === 403 || status === 404) {
    return /no endpoint|no provider|model not found|not available|unavailable|not support|response_format|structured|json_schema|rate|quota|credit|guardrail|data policy/i.test(
      message
    );
  }
  return false;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callOpenRouter(input: {
  model?: string;
  task?: OpenRouterTask;
  fallbackTask?: OpenRouterTask;
  kind?: "text" | "image" | "json";
  messages: OpenRouterMessage[];
  temperature?: number;
  disableReasoning?: boolean;
  responseFormat?: { type: "json_schema"; json_schema: JsonSchema };
}): Promise<string> {
  const explicit = input.model?.trim();
  const chain = uniq([
    ...(explicit ? [explicit] : resolveTaskChain(input.task, input.kind)),
    ...resolveTaskChain(input.fallbackTask ?? "fallback", input.kind),
  ]);

  async function request(activeModel: string): Promise<Response> {
    return fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getApiKey()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000",
        "X-Title": "Career Readiness",
      },
      body: JSON.stringify({
        model: activeModel,
        messages: input.messages,
        temperature: input.temperature ?? 0.7,
        stream: false,
        ...(input.disableReasoning ? { reasoning: { enabled: false } } : {}),
        ...(input.responseFormat ? { response_format: input.responseFormat } : {}),
      }),
    });
  }

  const failures: string[] = [];
  let sawRateLimit = false;

  // Free capacity is bursty: after a full pass of rate limits, wait briefly and make one more pass.
  for (let pass = 0; pass < 2; pass += 1) {
    sawRateLimit = false;

    for (const model of chain) {
      let response: Response;
      try {
        response = await request(model);
      } catch (error) {
        failures.push(`[${model}] ${error instanceof Error ? error.message : "network error"}`);
        continue;
      }

      if (response.ok) {
        const text = await decodeOpenRouterContent(response);
        if (text.trim()) return text;
        failures.push(`[${model}] empty response`);
        continue;
      }

      const message = await readErrorMessage(response);
      failures.push(`[${model}] ${message || `status ${response.status}`}`);
      if (response.status === 429) sawRateLimit = true;

      if (!isRecoverable(response.status, message)) {
        throw new Error(message || `OpenRouter request failed with status ${response.status}.`);
      }
    }

    if (!sawRateLimit || pass === 1) break;
    await sleep(2500);
  }

  throw new Error(`All OpenRouter models failed. ${failures.join(" | ")}`);
}

/**
 * Simple helper that sends a text prompt and returns the response text.
 */
export async function generate(prompt: string, temperature = 0.7, options?: CallOptions): Promise<string> {
  const messages: OpenRouterMessage[] = [];
  if (options?.system) {
    messages.push({ role: "system", content: options.system });
  }
  messages.push({ role: "user", content: prompt });
  return callOpenRouter({
    model: options?.model,
    task: options?.task ?? "careerCopilot",
    fallbackTask: options?.fallbackTask ?? "fallback",
    kind: "text",
    messages,
    temperature,
    disableReasoning: options?.disableReasoning,
  });
}

/**
 * Multimodal helper that accepts text plus base64 image data URLs.
 */
export async function generateWithImages(
  textPrompt: string,
  imageDataUrls: string[],
  temperature = 0,
  options?: CallOptions
): Promise<string> {
  const parts: OpenRouterMessagePart[] = [
    { type: "text", text: textPrompt },
    ...imageDataUrls
      .filter((url) => typeof url === "string" && url.startsWith("data:image/"))
      .map((url): OpenRouterMessagePart => ({ type: "image_url", image_url: { url } })),
  ];

  const messages: OpenRouterMessage[] = [];
  if (options?.system) {
    messages.push({ role: "system", content: options.system });
  }
  messages.push({ role: "user", content: parts });

  return callOpenRouter({
    model: options?.model,
    task: options?.task ?? "fallback",
    fallbackTask: options?.fallbackTask ?? "fallback",
    kind: "image",
    messages,
    temperature,
    disableReasoning: options?.disableReasoning,
  });
}

/**
 * Structured JSON helper for schema-guided outputs.
 */
export async function generateJson(
  prompt: string,
  schema: JsonSchema,
  temperature = 0,
  options?: CallOptions
): Promise<string> {
  return callOpenRouter({
    model: options?.model,
    task: options?.task ?? "resumeIntelligence",
    fallbackTask: options?.fallbackTask ?? "fallback",
    kind: "json",
    messages: [{ role: "user", content: prompt }],
    temperature,
    disableReasoning: options?.disableReasoning,
    responseFormat: { type: "json_schema", json_schema: schema },
  });
}
