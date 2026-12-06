import type { ModelId, ModelMetadata } from "./types";

export const MODEL_REGISTRY: Readonly<Record<ModelId, ModelMetadata>> = {
  "nvidia/nemotron-3.5-super-vl:free": {
    id: "nvidia/nemotron-3.5-super-vl:free",
    label: "Nemotron 3.5 Super VL (free)",
    capabilities: ["text", "json", "vision", "streaming"],
    contextWindow: 1000000,
    supportsStreaming: true,
    supportsJsonMode: true,
  },
  "google/gemma-4-31b-it:free": {
    id: "google/gemma-4-31b-it:free",
    label: "Gemma 4 31B (free)",
    capabilities: ["text", "json", "vision", "streaming"],
    contextWindow: 262144,
    supportsStreaming: true,
    supportsJsonMode: true,
  },
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": {
    id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    label: "Nemotron 3 Nano Omni (free)",
    capabilities: ["text", "json", "vision", "reasoning", "streaming"],
    contextWindow: 262144,
    supportsStreaming: true,
    supportsJsonMode: true,
  },
  "nvidia/nemotron-3-ultra-550b-a55b:free": {
    id: "nvidia/nemotron-3-ultra-550b-a55b:free",
    label: "Nemotron 3 Ultra 550B (free)",
    capabilities: ["text", "json", "reasoning", "streaming"],
    contextWindow: 262144,
    supportsStreaming: true,
    supportsJsonMode: false,
  },
  "openrouter/free": {
    id: "openrouter/free",
    label: "OpenRouter Free Router",
    capabilities: ["text", "json", "vision", "streaming"],
    contextWindow: 131072,
    supportsStreaming: true,
    supportsJsonMode: true,
  },
} as const;
export function getModelMetadata(id: ModelId): ModelMetadata {
  const meta = MODEL_REGISTRY[id];
  if (!meta) throw new Error(`Model not found in registry: "${id}"`);
  return meta;
}

export function modelHasCapability(
  id: ModelId,
  capability: ModelCapability
): boolean {
  return MODEL_REGISTRY[id]?.capabilities.includes(capability) ?? false;
}

// Re-exported for convenience
import type { ModelCapability } from "./types";
