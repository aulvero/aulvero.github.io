---
title: Introduction
description: Our focus, the current training code, and how to explore the project.
order: 1
section: Start here
---

Aulvero builds **small general-purpose language models in English and French**, with a focus on capability and memory use.

Our first release, **[Aulvero 1](/models/aulvero-1/)** (Heron 500M and Kestrel 250M), trains from 11 to 14 December 2026.

## About these docs

These pages describe the current training code, data recipes, and configurations. Names such as `kestrel-250m` in commands refer to configurations in the training repository.

Model cards are on [Models](/models/). Compare their specifications on [Comparison](/comparison/).

## Repositories

| Repository | What it holds |
|---|---|
| [aulvero-agent](https://github.com/aulvero/aulvero-agent) | The assistant that runs the models on your computer ([install it](/docs/agent/)) |
| [aulvero-train](https://github.com/aulvero/aulvero-train) | Pre-training and fine-tuning code, model configs, data recipes |
| [aulvero.github.io](https://github.com/aulvero/aulvero.github.io) | This website and these docs |
| [huggingface.co/Aulvero](https://huggingface.co/Aulvero) | Future model releases |

## Quick start

You need Python 3.11+ and, for real runs, one or more NVIDIA GPUs. The tests run on a laptop CPU.

```bash
git clone https://github.com/aulvero/aulvero-train
cd aulvero-train
make install                 # .venv + dependencies
make test                    # unit tests, a few seconds on CPU
```

Check the pipeline end to end on the small pilot mix before spending real compute:

```bash
make prepare MIX=pilot       # download, tokenizer, packed token files
make pilot                   # 2,000-step pipeline check
```

To run the example training configuration:

```bash
make prepare                                 # main French / English / code mix
make pretrain MODEL=kestrel-250m GPUS=8      # -> Base
make finetune MODEL=kestrel-250m GPUS=8      # -> Instruct
make export   MODEL=kestrel-250m             # -> Hugging Face format
```

Run `make help` to list every command.

## Repository layout

```text
aulvero/          shared package: model, configs, data, chat format, LR schedules
pretrain/         pre-training entry point            -> Base models
finetune/         supervised fine-tuning entry point  -> Instruct models
configs/          one file per model + defaults.yaml shared by all of them
data/mixes/       pre-training data recipes (pretrain, code, pilot)
data/sft/         fine-tuning data (example.jsonl shows the format)
scripts/          data download, tokenizer, packing, launchers, export, sampling
tests/            unit and export tests
```

Generated files (`data/raw`, `data/packed`, `artifacts`, `checkpoints`, `exports`) are git-ignored.
Weights belong on Hugging Face, not in git.
