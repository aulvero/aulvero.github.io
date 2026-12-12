---
title: Training
description: Configs, pre-training, fine-tuning, sampling and exporting a model to Hugging Face.
order: 6
section: Training
---

The commands below use the Kestrel 250M configuration from the training code. For the full story of
how [Aulvero 1](/models/aulvero-1/#training) is trained, from data to reinforcement learning, see its page.

## Configs

Every model has one file in `configs/` with three sections:

- **`model`:** the shape
- **`pretrain`:** settings for pre-training
- **`finetune`:** settings for fine-tuning

Shared values live in `configs/defaults.yaml`, so a model file only lists what is specific to it.

```yaml
# configs/kestrel-250m.yaml
model:
  name: kestrel-250m
  max_seq_len: 2048
  n_layers: 26
  d_model: 896
  n_heads: 14
  n_kv_heads: 2
  d_ff: 2304

pretrain:
  seq_len: 2048
  micro_batch_size: 16          # per GPU (37 GB peak on a 64 GB MI210)
  global_batch_tokens: 786432   # gradient accumulation is derived from this
  max_steps: 20000              # fallback; with --deadline the length comes from the time budget
  learning_rate: 0.002
```

## Pre-training

```bash
GPUS=8 bash scripts/pretrain.sh kestrel-250m     # or: make pretrain MODEL=kestrel-250m GPUS=8
```

- **Batch size in tokens.** You set `global_batch_tokens`, and gradient accumulation is derived from
  it, so the same config works on 1 or 64 GPUs.
- **Warmup-stable-decay schedule.** The learning rate warms up, stays flat, then decays linearly over
  the last 20% of steps. To train longer, raise `max_steps` and resume from a checkpoint taken
  *before* the decay began.
- **Time budgets.** With `--deadline <unix time>`, the trainer measures its own speed and sets the
  number of steps so the decay ends just before the deadline. This is how Aulvero 1 fits a fixed
  cluster reservation.
- **Checkpoints.** A `step-*.pt` file is written every `save_interval` steps and at least every 30 minutes (the last 2 are kept),
  plus `final.pt`. Writes are atomic, so a crash never leaves a broken file.
- **Logs.** Printed and appended to `checkpoints/<model>/pretrain/metrics.jsonl`.

To resume:

```bash
GPUS=8 bash scripts/pretrain.sh kestrel-250m \
  --resume checkpoints/kestrel-250m/pretrain/step-0020000.pt
```

### Example training budget

Without a deadline, the length is `max_steps × global_batch_tokens`:

| Configuration | Steps | Tokens / step | Total tokens |
|---|---:|---:|---:|
| Kestrel 250M | 20,000 | 786,432 | 15.7B |

## Fine-tuning

```bash
GPUS=8 bash scripts/finetune.sh kestrel-250m     # or: make finetune MODEL=kestrel-250m GPUS=8
```

Fine-tuning starts from `checkpoints/<model>/pretrain/final.pt` and writes
`checkpoints/<model>/sft/final.pt`. Defaults are in the `finetune` section of
`configs/defaults.yaml`: two epochs, cosine schedule, peak learning rate 1e-4. See
[Data](/docs/data/#fine-tuning-data) for the expected format.

## Trying a checkpoint

```bash
# Base model: continues text
python scripts/generate.py --checkpoint checkpoints/kestrel-250m/pretrain/final.pt \
  --prompt "La France est"

# Instruct model: answers as an assistant
python scripts/generate.py --checkpoint checkpoints/kestrel-250m/sft/final.pt \
  --chat --prompt "Explique la photosynthèse."
```

## Exporting and publishing

```bash
python scripts/export_hf.py \
  --checkpoint checkpoints/kestrel-250m/sft/final.pt \
  --output exports/Kestrel-250M-Instruct-v1

huggingface-cli upload Aulvero/Kestrel-250M-Instruct-v1 exports/Kestrel-250M-Instruct-v1
```

The export is a standard `Qwen3ForCausalLM` folder in safetensors format, with the tokenizer and chat
template included. Once uploaded, set the variant's status to `"released"` in the website's
`src/data/models.ts`, and the model page will link to it.

## Roadmap

- Code variant: continued pre-training on the `code` recipe with fill-in-the-middle
- Context extension to 8K+ with RoPE scaling during the decay phase
- An evaluation harness for general language understanding and generation
