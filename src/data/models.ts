/*
  Aulvero model registry
  ----------------------
  Shared model data for the home page, model pages and comparison.
  Technical guides in src/content/docs should be kept in sync with config changes.

  - Release a model:  set a variant's status to "released" and `released` to a date ("2026-12-01").
  - New version:      add an entry to that model's `versions` list.
  - New size:         copy a model entry. Its page appears at /models/<id>/.

  Shapes and training budgets mirror configs/*.yaml in Aulvero/aulvero-train.
*/

export type Status = "planned" | "training" | "released";
export type VariantId = "base" | "instruct" | "code";

export interface Variant {
  id: VariantId;
  name: string;
  summary: string;
  description: string;
  producedBy: string;
  /** Variants marked `upcoming` are announced but not yet part of every model. */
  upcoming?: boolean;
}

export interface ModelVersion {
  version: string;
  released: string | null;
  variants: Partial<Record<VariantId, Status>>;
}

export interface Model {
  id: string;
  name: string;
  params: number;
  context: number;
  config: { layers: number; hidden: number; heads: number; kvHeads: number; ffn: number };
  /** Pre-training tokens: an estimate until the run ends, then the measured count. */
  trainingTokens: number;
  license: string;
  summary: string;
  versions: ModelVersion[];
}

export const site = {
  name: "Aulvero",
  tagline: "More intelligence. Less memory.",
  description:
    "Aulvero is a GitHub organization working toward capable, small language models with a lower memory footprint. Follow our research, documentation and updates.",
  links: {
    github: "https://github.com/aulvero",
    trainingRepo: "https://github.com/aulvero/aulvero-train",
    huggingFace: "https://huggingface.co/Aulvero",
  },
};

export const architecture = {
  type: "Decoder-only transformer",
  attention: "Grouped-query attention",
  qkNorm: "Per-head RMSNorm",
  positional: "RoPE, θ = 50,000",
  activation: "SwiGLU",
  norm: "RMSNorm, pre-norm",
  vocab: 49152,
  tiedEmbeddings: true,
  hfArchitecture: "Qwen3ForCausalLM",
};

export const variants: Variant[] = [
  {
    id: "base",
    name: "Base",
    summary: "Pre-trained",
    description:
      "The raw pre-trained model. It continues text rather than following instructions. Use it as the starting point for your own fine-tuning. Its repository ends in -Base.",
    producedBy: "Pre-training on text and code",
  },
  {
    id: "instruct",
    name: "Instruct",
    summary: "Follows instructions",
    description:
      "Trained from Base to follow instructions and hold a conversation in English and French. Most people should start here. Its repository has no suffix, for example Heron-1-500M.",
    producedBy: "Supervised fine-tuning, DPO and GRPO on top of Base",
  },
];

/** The first generation, trained on Grid'5000 (see /models/aulvero-1/). */
export const release = {
  id: "aulvero-1",
  name: "Aulvero 1",
  version: "1",
  /** Grid'5000 reservation, Central European Time. */
  trainingWindow: "Friday 11 December 2026, 19:00, to Monday 14 December, 09:00 (CET)",
};

// Order: the main model first. `params` is the nominal size used in names (Heron-1-500M);
// the exact count is derived from `config` (lib/models.ts: exactParams).
// trainingTokens is an estimate: pre-training length is set by the time budget, and the
// real count is published after the run.
export const models: Model[] = [
  {
    id: "heron",
    name: "Heron",
    params: 500e6,
    context: 2048,
    config: { layers: 31, hidden: 1152, heads: 18, kvHeads: 6, ffn: 3072 },
    trainingTokens: 30e9,
    license: "TBA",
    summary:
      "Our main small model: a 500M-parameter bilingual (English and French) model for chat, writing help and simple code.",
    versions: [{ version: "1", released: null, variants: { base: "training", instruct: "training" } }],
  },
  {
    id: "kestrel",
    name: "Kestrel",
    params: 250e6,
    context: 2048,
    config: { layers: 26, hidden: 896, heads: 14, kvHeads: 2, ffn: 2304 },
    trainingTokens: 20e9,
    license: "TBA",
    summary:
      "Half the size of Heron, for laptops, CPUs and other hardware with little memory. Bilingual English and French.",
    versions: [{ version: "1", released: null, variants: { base: "training", instruct: "training" } }],
  },
];
