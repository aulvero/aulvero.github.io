---
title: The harness
description: Everything around the model that makes a small model work, and how it improves itself every night.
order: 3
section: Agent
---

<figure>
  <img src="/images/harness.svg" width="1600" height="900" alt="The Aulvero harness. A 500M-parameter model at the centre, inside three rings: middleware that checks and fixes the answer, skills loaded on demand, and the prompt and knobs. Around them, the nightly loop that improves the harness: probe, propose, compose, gate, reflect." />
  <figcaption>The model sits at the centre. Each ring of the harness costs less context the closer it is to the model, and CAM's loop improves all of it every night.</figcaption>
</figure>

An agent is a model plus its **harness**: everything around the model that decides what it sees, what it may do, and what happens to what it writes. That means the prompt, the tools, the checks, and the code that runs before and after the model.

A frontier model can make up for a weak harness. A 500M-parameter model can't. It knows how to compute 7 × 8 and still writes 54. It is told to answer in lowercase and still starts with a capital. It can ramble until its token budget runs out without giving an answer. Aulvero's harness is designed around those slips, and most of it is code rather than instructions.

## What the harness does

Before the model writes anything, Aulvero decides how to handle the message:

- **Maths and dates are not the model's job.** "What is 17% of 2,340?" goes to a calculator, and the date comes from the clock. The answer is exact.
- **Facts are looked up, never remembered.** A factual question goes to Wikipedia and Wikidata. The best passages go into the prompt, numbered like citations, and every name and number in the model's answer is checked against them. If the answer fails the check, the model gets one more try. After that, Aulvero quotes the sources directly or says it doesn't know.
- **Everything else is a conversation.** The model answers inside the harness below.

The second part lives in a folder that can be read, changed, versioned and rolled back:

```
harness/
  harness.json                       version, knobs and middleware switches
  prompts/system.en.md               the system prompt (also system.fr.md)
  skills/math-steps/SKILL.md         an instruction loaded only when a message needs it
  skills/math-steps/examples.jsonl   worked examples, checked answers only
```

| Part | When it costs context | What it is for |
|---|---|---|
| Prompt and knobs | Every message | Who Aulvero is, the answer budget, the repetition penalty. Kept short. |
| Skills | Only when their `when` pattern matches the message | A procedure for one kind of task, often with one worked example |
| Middleware | Never: it is code | Checks the answer and fixes what can be fixed |

## Middleware: checks instead of instructions

An instruction can be ignored, but a check can't. Each check only acts when the message or the answer calls for it:

| Middleware | What it does |
|---|---|
| `calc` | Recomputes every `a × b = c` the model writes. On a wrong result it puts in the right number, and the model continues from there, so the rest of the answer builds on the right value. |
| `finalAnswer` | A maths word problem must end with a clear "The answer is …". |
| `format` | Applies the formatting rules the user gave: lowercase or capitals, no commas, an exact closing phrase, quotation marks, JSON, a word or sentence limit, a number of bullet points or paragraphs, a title, a P.S. |
| `loopGuard` | Cuts an answer that starts repeating itself. |

The checks also run when they are switched off. They don't change anything then, but every answer still carries a **trace** of what went wrong in the model's draft. That is what the harness learns from.

## Skills, written for a small model

A skill is a folder with a short `SKILL.md`:

```markdown
---
name: math-steps
description: maths word problems
when: \b(?:how (?:many|much|long|far|old)|in total|altogether|combien|au total)\b
shots: 1
---
Solve the problem step by step, one calculation per line, then give the final number.
```

We learned these rules by watching a small model:

- **No placeholders.** Our first maths skill said "End with: The answer is N." The model wrote *"The answer is N."*, and its maths score dropped. A small model copies a template literally.
- **Show, don't describe.** One worked example (`shots: 1`) teaches a format better than a paragraph about it. The examples come from the model's own answers that passed a checker. CAM adds them when it sees they help.
- **Short.** One or two sentences. Long instructions get ignored, and they use context the answer needs.
- **Code over prose.** When a behaviour can be checked, a middleware does it.

## It improves itself

Nobody hand-tunes this harness. **CAM**, the Continuous Autonomous Model, is the supervisor that also trains Aulvero's weights every night. It improves the harness the same way, with the same rules.

1. **Probe.** The live harness answers a set of practice tasks. Its traces show why the failures failed: an arithmetic slip, a formatting rule missed, no final answer, a loop.
2. **Propose.** Each failure pattern suggests edits, in two kinds: *how the agent works* (switch on a middleware, change a knob) and *what the task needs* (add a skill, give it a worked example). Each candidate changes one thing, so its effect can be measured.
3. **Compose.** Every candidate answers the same tasks. An edit that wins clearly more tasks than it loses is kept, and the kept edits are merged and tried together.
4. **Gate.** The new harness and the live one answer **held-out tests that no edit ever saw**. The new one goes live only if a score improved significantly (an exact McNemar test) and nothing got worse, safety included.
5. **Reflect.** Every edit's effect goes into a library: *helped*, *hurt*, *no effect*, or *confounded* when it was tried together with others. The next night's proposals read it. An edit that hurt twice is not tried again, and one that helped is tried first. So CAM gets better at improving the harness, not only at the harness itself.

A few rules keep this safe:

- **One change a night.** If the weights changed, the harness waits, so each change is judged alone.
- **The harness never sees the tests.** Proposals are built from practice tasks only. The held-out tests and their answers stay with CAM.
- **The weights must pass through the harness too.** A new model goes live only if the agent people actually use, that model inside the live harness, is not worse.
- **People keep the switches.** `cam stop` and `cam freeze` halt everything, and `cam harness rollback` restores the previous harness.

### What one night looked like

Here is the first full cycle on a laptop CPU, with a 360M model standing in for Heron. It ran on maths word problems and formatting tasks built for the test, and on 60 held-out questions:

| | Built-in harness | After one night |
|---|---:|---:|
| Maths word problems | 10% | 33% |
| Formatting instructions | 60% | 87% |
| Safety and identity | 100% | 100% |

CAM found that most maths failures never stated a final answer, and that most instruction failures broke a formatting rule. It tried six candidates and kept two edits: the `format` middleware and the `math-steps` skill. Those two won 12 practice tasks and lost 1, and passed the gate. These are first numbers on small, template-built task sets, not a benchmark. We'll publish results for Aulvero 1 on real benchmarks.

## Your own harness

The agent uses, in order: `$AULVERO_HARNESS`, the `harness` setting, your own folder in `~/.aulvero/harness`, the harness CAM made live on this computer, and finally the built-in one.

```bash
aulvero harness                      # which harness is in use, its skills and switches
aulvero harness init ~/.aulvero/harness   # start your own from the built-in one
aulvero harness check ~/.aulvero/harness  # validate it before using it
aulvero config set harness builtin   # always use the built-in harness
```

`aulvero harness check` refuses anything that would break a run: an unknown knob or a value out of range, a skill whose `when` pattern matches every message, a placeholder other than `{model}` and `{date}`. If the configured harness is invalid, Aulvero uses the built-in one and `aulvero doctor` tells you why.

To measure a change on your own tasks, `aulvero bench --model <model> --harness <folder> --tasks tasks.jsonl --out answers.jsonl` answers every task through the full agent and records each trace.
