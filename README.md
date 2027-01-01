# ⚡ TokenGuard Studio

**Find out where your AI coding budget went. Inspect your session logs locally, identify expensive retries, and set spending limits before your next run.**

- **Live Free Web Studio**: https://singguge-cpu.github.io/tokenguard-2027/
- **Free AI Coding Starter Kit (`$0+`)**: https://singguge.gumroad.com/l/claude-mcp-quickstart-2027
- **TokenGuard Pro (`$29.99` regular · `$14.99` 7-day launch offer Dec 27 – Jan 3, first 10 buyers with code `LAUNCH7`)**: https://singguge.gumroad.com/l/tokenguard-2027-pro/LAUNCH7

> 🇯🇵 **日本語ユーザーの方へ**
> - **無料 Web 版（日本語 UI 対応・完全ローカル処理）**：https://singguge-cpu.github.io/tokenguard-2027/?lang=ja （`.jsonl` ログをブラウザにドロップして高額ターン・リトライ・キャッシュ/長文跳ね上がりを即分析。**2027年1月1日 `gemini-3.8-flash` 2倍改定 & 1月12日 `gemini-4` キャッシュ書込 1.25x 自動切替＋任意単価カスタム対応**）
> - **TokenGuard Pro（ローカル `127.0.0.1` HTTP 429 予算遮断プロキシ＋一括ログ監査 CLI）**：依存ゼロ約290行の可読 `.mjs`・SSE ストリーミング透過・`warn_only` / `downgrade` 切替対応。**通常 `$29.99` → 2027年1月3日まで先着10名限定 `$14.99`（クーポン `LAUNCH7` 自動適用）**：https://singguge.gumroad.com/l/tokenguard-2027-pro/LAUNCH7

---

## Reproducible Local Budget-Cap Demo (Simulated Mock Upstream · `$0` API Spend)

![TokenGuard local HTTP 429 budget cap demo](./demo-tokenguard.gif)

Run the exact test yourself locally with zero npm dependencies (Node.js 18+):

```bash
node test/repro-budget-cap.mjs
```

Full verified 6/6 test log & official pricing citations: [docs/REPRO_BENCHMARK.md](./docs/REPRO_BENCHMARK.md).

What this local simulation proves:
1. Accurate `claude-opus-5-6` billing including 5-minute cache write (`$5/1M`) + cache read (`$0.20/1M`).
2. Accurate `gpt-6.2-sol` long-context tier (`>272,000` input tokens → `2x` input/cache, `1.5x` output).
3. Accurate `claude-haiku-5-5` long-context tier (`>100,000` input tokens → `5x` jump from `$0.10/$0.50` to `$0.50/$2.50`).
4. **Hard pre-flight `HTTP 429` (`tokenguard_budget_exceeded`)** blocking the next request before it hits upstream (`Upstream hits leaked = 0`).
5. **Hard `HTTP 429` (`tokenguard_retry_loop_detected`)** stopping repeated identical CI retries after your configured limit.
6. **Automatic 2027 date-aware rate transitions**: `gemini-3.8-flash` (`$0.75/$3.75` → `$1.50/$7.50` on `2027-01-01`) and `gemini-4-carbon` cache writes (`1.25x` on `2027-01-12`).

---

## Local Proxy Trust & Behavior FAQ
- **Are API keys logged?** No — auth headers are forwarded in memory only and never written to JSONL logs or `/dashboard`.
- **Does it upload code or prompts?** Never — binds to `127.0.0.1` only and forwards exclusively to your configured upstream URL.
- **Do streaming (SSE) responses work?** Yes — `text/event-stream` chunks stream straight through while parsing SSE `usage` frames.
- **Can concurrent in-flight requests exceed the cap?** Yes, slightly — caps are enforced pre-flight on settled spend; set a small safety margin for parallel agents.
- **How do I avoid false-positive cutoffs?** Start in `onTrip: "warn_only"` (shadow audit) or `onTrip: "downgrade"` (cheaper fallback model) before enabling hard `HTTP 429`.
- **How do I recover/bypass instantly?** `unset ANTHROPIC_BASE_URL OPENAI_BASE_URL` — zero system or IDE files modified.

---

## Official Pricing Reference Sources (Checked `2026-12-27` — Custom Rates Supported)
- Anthropic: https://platform.claude.com/docs/en/about-claude/pricing (`claude-opus-5-6`, `claude-sonnet-5-6`, `claude-fable-5-2`, `claude-haiku-5-5`, `claude-sonnet-4-6`)
- OpenAI: https://developers.openai.com/api/docs/pricing (`gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna` — `>272K` long-context tier)
- Google Gemini: https://ai.google.dev/gemini-api/docs/pricing (`gemini-4-carbon`, `gemini-4-neon`, `gemini-helium`, `gemini-3.8-flash` — `$1.50/$7.50` active effective Jan 1, 2027 after Dec 31 promo; Gemini 4 `1.25x` cache writes start Jan 12, 2027)

---

## Free Web Studio vs. TokenGuard Pro — Exact Workflow Difference

| Workflow Step | Free Web Studio (This Repo) | TokenGuard Pro (`$29.99` · `$14.99` Launch) |
| :--- | :--- | :--- |
| **Cost Modeling** | Scenario simulator (13 checked models + custom rate override) | Offline HTML studio + live per-request metering on localhost |
| **Runtime Spend Cutoff** | Generates config JSON only (no local proxy server) | Runs `tokenguard-proxy.mjs` (`HTTP 429`, `downgrade`, or `warn_only` + live SSE pass-through) |
| **Session Log Forensics** | Manual drop of 1 `.jsonl` file in browser | `tokenguard-audit.mjs` batch-scans `~/.claude/projects/**/*.jsonl` & exports Markdown + CSV |
| **CI & Hooks** | Manual copy | Includes `budget-guard-hook.mjs`, GitHub Actions CI guard & `node --test` integration tests |

---

## Honest Comparison: When Free Tools Are Enough vs. TokenGuard Pro

| Approach | Best For | Key Trade-off |
| :--- | :--- | :--- |
| **Anthropic / OpenAI Console Billing Limits** | Org-wide monthly hard spend ceilings | Delayed alerts; cannot stop a single runaway coding loop at `$1.50/session` or detect identical retry loops |
| **`ccusage` / Local CLI Log Readers (Free OSS)** | Quick terminal summary of past Claude Code sessions | Post-hoc reporting only — tells you what you already spent, does not intercept live requests |
| **LiteLLM Proxy / Enterprise AI Gateways (OSS/SaaS)** | Multi-team routing, RBAC, centralized DB analytics | Requires Python/Docker/Postgres stack and ongoing ops overhead |
| **TokenGuard Free Studio (This Repo, MIT)** | Investigating past `.jsonl` logs & simulating model rates locally | Browser-only analysis; does not block live requests |
| **TokenGuard Pro (`$14.99` Launch / `$29.99` Reg.)** | Solo devs & small teams wanting a **290-line, zero-dep, inspectable localhost HTTP 429 / SSE / retry-loop circuit breaker** + batch log forensics | Localhost single-machine proxy (`127.0.0.1`); not a multi-tenant cloud gateway |

## Companion Developer Tools (MAW Developer Tools)
- 🧩 **AgentRules Studio** (Safe multi-IDE `CLAUDE.md` / `AGENTS.md` / Cursor `.mdc` sync): https://agent-rules-2027-977732096673.us-east1.run.app
- 🛡️ **MCPShield Studio** (Local MCP & Claude Code static security auditor): https://singguge-cpu.github.io/mcpshield-2027/
- 💎 **Complete AI Engineering Suite (All 3 Pro Kits — `$39.99`)**: https://singguge.gumroad.com/l/ai-engineering-suite-2027

## License
MIT (Web Studio & Reproducible Benchmark).
