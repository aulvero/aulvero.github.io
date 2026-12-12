---
title: Get the agent
description: Install Aulvero, the small assistant that runs on your computer, and start using it.
order: 2
section: Agent
---

**Aulvero** is a small AI assistant that runs on your own computer. The model runs locally: your questions are never sent to a server. When you ask about facts, it looks them up on Wikipedia and Wikidata and checks its answer against those sources before showing it.

It is built for small models like [Heron 500M and Kestrel 250M](/models/aulvero-1/). What surrounds the model, its [harness](/docs/harness/), does much of the work.

## Install

On **macOS or Linux**, paste this in a terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/aulvero/aulvero-agent/main/install.sh | bash
```

Then start it:

```bash
aulvero
```

What the installer does:

- It downloads the latest [release](https://github.com/aulvero/aulvero-agent/releases), built and tested by CI, and checks it against its SHA-256.
- It installs it in `~/.local/share/aulvero` and adds an `aulvero` command in `~/.local/bin`.
- Aulvero needs Node.js 22 or newer. If yours is missing or older, the installer downloads a private copy that only Aulvero uses, checked against nodejs.org's checksums.
- Nothing is installed system-wide, and nothing needs `sudo`.

The model downloads the first time you start Aulvero. After that, it works offline.

| To… | Run |
|---|---|
| Install a given version | `curl -fsSL …/install.sh \| bash -s -- --version 0.1.3` |
| Build from the source code | `curl -fsSL …/install.sh \| bash -s -- --ref main` |
| Update now | `aulvero update` (it also updates itself when a session ends) |
| Check the installation | `aulvero doctor` |
| Remove it | `aulvero delete` (asks whether to keep your settings and models) |

**On Windows**, install [Node.js 22 or newer](https://nodejs.org/). Then install the `.tgz` file of the [latest release](https://github.com/aulvero/aulvero-agent/releases/latest) with npm:

```bash
npm install -g https://github.com/aulvero/aulvero-agent/releases/download/v0.1.3/aulvero-0.1.3.tgz
```

## Use it

```bash
aulvero                                   # a conversation
aulvero "who painted the Mona Lisa?"      # a conversation that starts with a question
aulvero -p "what is 17% of 2,340?"        # print the answer and exit
aulvero -p --json "when was Lyon founded?"   # the answer, its verdict and sources as JSON
cat notes.txt | aulvero -p "what are the deadlines?"
aulvero --continue                        # pick up the last conversation in this folder
```

Every answer says how far you can trust it:

| Verdict | Meaning |
|---|---|
| Exact | Computed by a calculator, or read from the clock. The model is not involved. |
| Checked | Every name and number in the answer was found in the sources. |
| Quoted | The model's answer didn't pass the check, so Aulvero quotes the sources instead. |
| Not checked | Lookups are off, or the question can't be looked up. |
| Won't guess | The sources don't answer the question, so Aulvero says so instead of guessing. |

Aulvero also reads what you point it at: a link in your message, or a file written `@notes.md`.

## Models

```bash
aulvero models                 # on this computer and on Hugging Face
aulvero models pull kestrel    # download one
aulvero --model kestrel        # use it for this session
aulvero --dtype q8             # 4x smaller download, slightly less accurate
```

`heron` is the main model, and `kestrel` is half its size for small machines. Until [Aulvero 1](/models/aulvero-1/) is published, you can try Aulvero with another small model:

```bash
aulvero --model HuggingFaceTB/SmolLM2-360M-Instruct
```

## Settings

`aulvero config` shows your settings. `aulvero config set <key> <value>` changes one.

| Setting | Default | What it does |
|---|---|---|
| `model` | `heron` | `heron`, `kestrel`, a Hugging Face repo or a local folder |
| `web` | `on` | Look facts up on Wikipedia and Wikidata, and check answers against them |
| `language` | `auto` | `auto`, `en` or `fr` |
| `harness` | `auto` | Which [harness](/docs/harness/) to use: `auto`, `builtin` or a folder |
| `autoUpdate` | `on` | Install new versions when a session ends |
| `braveApiKey`, `searxngUrl` | empty | Search the whole web, not only Wikipedia |

Everything Aulvero keeps is in `~/.aulvero`: settings, conversations and downloaded models. Set `AULVERO_HOME` to move it. Set `AULVERO_OFFLINE=1` to make sure nothing is downloaded.

## Source code

The agent is open source: [github.com/aulvero/aulvero-agent](https://github.com/aulvero/aulvero-agent).
