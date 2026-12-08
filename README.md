# Codex Worklog Commentary

[![npm version](https://img.shields.io/npm/v/antigravity-codex-worklog.svg)](https://www.npmjs.com/package/antigravity-codex-worklog)
[![GitHub release](https://img.shields.io/github/v/release/lemonxiny55/antigravity-codex-worklog)](https://github.com/lemonxiny55/antigravity-codex-worklog/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

English | [简体中文](./README.zh-CN.md)

> **Stop watching your AI agent run 15 silent tool calls inside collapsed `Thought` blocks just to say "Done!"**  
> Bring OpenAI Codex-style milestone progress commentary and evidence-anchored engineering worklogs to Google Antigravity — high signal, zero per-command chatter, so you can verify facts live and steer mid-run.

<!-- TODO: Replace with recorded 20s demo -->
<!-- ![Codex Worklog Demo](./assets/demo.gif) -->

---

## Quick Start (10 Seconds)

```bash
npx antigravity-codex-worklog@latest
```

Restart Antigravity (or start a new session), then toggle **Codex Worklog Commentary** in **Skills & Customizations**.

---

## Before vs. After

**Without plugin (default silent chain):**
```text
[Collapsed Thought block]
> Ran 12 tools silently...
"Done! I updated the files and checked everything."
```

**With `codex-worklog` enabled (live interleaved evidence):**
```text
Initial Preamble:
I'll create an isolated worktree from origin/main for the documentation fix
without touching existing dirty media files, then verify link checks and CI.

> Ran 3 commands (git status, git worktree add, link check)

Updated both READMEs in the isolated worktree while leaving 4 unrelated local
changes untouched. Local check verified 76 internal links; 2 external URLs hit
timeouts and are being re-checked individually. Next, I'll verify the external
URLs and open the PR.

> Ran 2 commands (curl verify, gh pr create)

PR #18 created and CI is green on Node 22/24. No pending review comments remain.
```

> **Tip — Steering Mid-Execution**: Because every update previews the exact next step, if you see the agent heading in the wrong direction, simply send a message while it is still working. Antigravity queues your message and redirects immediately after the current tool call finishes.

---

## Why & Inspiration

In OpenAI's open-source [`openai/codex`](https://github.com/openai/codex) and [`openai/harmony`](https://github.com/openai/harmony) specifications, coding agents separate output into three distinct layers:

1. **Internal Reasoning (`analysis`)**: Hidden scratchpad thinking.
2. **Interleaved Commentary (`commentary` / `MessagePhase::Commentary`)**: Short, factual progress updates (`default.md` *Preamble messages*, `gpt_5_codex_prompt.md` *Sharing progress updates*) placed directly between grouped tool executions.
3. **Final Answer (`final_answer`)**: Clean delivery without dumping raw file contents (*Presenting your work*).

By default, Antigravity models tend to place intermediate notes into collapsible `Thought` blocks (or status bars like `update_focus`) and execute long tool chains silently. **Codex Worklog Commentary v0.3.1** brings OpenAI Codex's adaptive commentary protocol into Antigravity's native plugin rule system — balancing short silent chaining with a long-run anti-black-box interval floor, plus guardrails against premature turn termination (`openai/codex#7900`) and Plan-to-Execution drift.

---

## Key Features (v0.3.1)

1. **Non-Substitutable Visible Channel + Short Silent Chaining**: Writes progress updates into visible assistant text alongside tool calls — explicitly forbidding `thought` blocks, `update_focus`, or `update_steps` from replacing visible commentary — while chaining 2–5 closely related probes, quick retries, or small edits silently.
2. **Adaptive Milestone & Interval Cadence (Anti-Chatter & Anti-Black-Box)**: Skips trivial Q&A and 1–2 quick lookups; emits a crisp 1–2 sentence initial preamble, updates on meaningful discoveries/pivots or before high-impact/external actions, and enforces a `~5–6` tool-call interval floor so long read-only research never goes silent for minutes.
3. **Evidence-Anchored Updates (No Boilerplate)**: Reports compact, concrete results (counts, paths, exact errors, pass/fail deltas, PR/CI status, and idempotency/deduplication checks before retrying external actions) plus scope guardrails and next direction when relevant.
4. **Anti-Premature-Termination Guardrail**: Prevents the `openai/codex#7900` failure pattern where an agent stops its turn right after outputting an interim status sentence.
5. **Plan-to-Execution Continuity**: Preserves visible adaptive progress updates across Antigravity's dual-stage workflow (`exit_plan_mode` handoff from planning to execution).
6. **Language Mirroring & Dry Worklog Tone**: Automatically writes in the user's language (English, Chinese, etc.) with zero conversational filler and cites file paths instead of dumping full file contents.

---

## Alternative Installation & Status Check

### Check `npx` Installation Status

```bash
npx antigravity-codex-worklog@latest status
```

### Install via `git clone`

Clone directly into your global Antigravity plugins directory (`~/.gemini/config/plugins/codex-worklog`):

#### Windows (PowerShell)

```powershell
git clone https://github.com/lemonxiny55/antigravity-codex-worklog.git "$env:USERPROFILE\.gemini\config\plugins\codex-worklog"
```

#### macOS / Linux

```bash
git clone https://github.com/lemonxiny55/antigravity-codex-worklog.git ~/.gemini/config/plugins/codex-worklog
```

### Activation

1. Restart Antigravity (or reload the agent service / start a new session) so the plugin rules are discovered.
2. Open **Skills & Customizations** in the sidebar to confirm **Codex Worklog Commentary** is enabled. You can toggle it on or off globally anytime without deleting files.

---

## Updating & Uninstalling

### Update

```bash
# Via npx
npx antigravity-codex-worklog@latest update
```

```powershell
# Or via git (Windows PowerShell)
git -C "$env:USERPROFILE\.gemini\config\plugins\codex-worklog" pull
```

```bash
# Or via git (macOS / Linux)
git -C ~/.gemini/config/plugins/codex-worklog pull
```

### Uninstall

```bash
# Via npx
npx antigravity-codex-worklog@latest uninstall
```

```powershell
# Or manually (Windows PowerShell)
Remove-Item -Recurse -Force "$env:USERPROFILE\.gemini\config\plugins\codex-worklog"
```

```bash
# Or manually (macOS / Linux)
rm -rf ~/.gemini/config/plugins/codex-worklog
```

---

## Repository Structure

```text
antigravity-codex-worklog/
├── package.json        # npm package & npx CLI entry
├── plugin.json         # Antigravity plugin manifest
├── bin/
│   └── cli.mjs         # Zero-dependency cross-platform plugin installer CLI
├── rules/
│   └── AGENTS.md       # Always-on global worklog commentary rule (no frontmatter)
├── assets/
│   └── logo.svg        # Dual-theme vector icon
├── README.md           # English documentation
├── README.zh-CN.md     # Chinese documentation
├── LICENSE             # MIT License
└── .gitignore
```

---

## License

[MIT](./LICENSE) © 2026 [lemonxiny55](https://github.com/lemonxiny55)
