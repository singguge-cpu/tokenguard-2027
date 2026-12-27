# ⚡ TokenGuard Studio 2027

**AI Agent FinOps cost simulator, local `.jsonl` session forensics, and zero-dependency HTTP 429 budget circuit-breaker proxy — using officially verified December 27, 2026 API rates.**

- **Live Free Web Studio**: https://singguge-cpu.github.io/tokenguard-2027/
- **Free Developer Starter Kit (`$0+`)**: https://singguge.gumroad.com/l/claude-mcp-quickstart-2027
- **TokenGuard 2027 Pro (`$29.99` regular · `$14.99` 7-day launch offer Dec 27 – Jan 3, first 10 buyers with code `LAUNCH7`)**: https://singguge.gumroad.com/l/tokenguard-2027-pro/LAUNCH7

---

## Reproducible Local Budget-Cap & Retry-Loop Verification (Run in 2 Seconds)

Zero npm dependencies (Node.js 18+):

```bash
node test/repro-budget-cap.mjs
```

Full verified test log & official pricing citations: [docs/REPRO_BENCHMARK.md](./docs/REPRO_BENCHMARK.md).

What the benchmark proves locally against a real local HTTP upstream:
1. Accurate `claude-opus-5-6` billing including 5-minute cache write (`$5/1M`) + cache read (`$0.20/1M`).
2. Accurate `gpt-6.2-sol` long-context surcharge (`>272,000` input tokens → `2x` input/cache, `1.5x` output).
3. Accurate `claude-haiku-5-5` long-context surcharge (`>100,000` input tokens → `5x` jump from `$0.10/$0.50` to `$0.50/$2.50`).
4. **Hard pre-flight `HTTP 429` (`tokenguard_budget_exceeded`)** stopping requests *before* touching the upstream API (`Upstream hits leaked = 0`).
5. **Hard `HTTP 429` (`tokenguard_retry_loop_detected`)** stopping repeated identical CI failure retries after the configured limit.

---

## Official Pricing Sources Verified (`2026-12-27`)
- Anthropic: https://platform.claude.com/docs/en/about-claude/pricing (`claude-opus-5-6`, `claude-sonnet-5-6`, `claude-fable-5-2`, `claude-haiku-5-5`, `claude-sonnet-4-6`)
- OpenAI: https://developers.openai.com/api/docs/pricing (`gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna` — `>272K` long-context tier)
- Google Gemini: https://ai.google.dev/gemini-api/docs/pricing (`gemini-4-carbon`, `gemini-4-neon`, `gemini-helium`, `gemini-3.8-flash` — promo `$0.75/$3.75` doubles to `$1.50/$7.50` on Jan 1, 2027; Gemini 4 `1.25x` cache writes start Jan 12, 2027)

---

## Free Web Studio vs. TokenGuard Pro — Exact Workflow Difference

| Workflow Step | Free Web Studio (This Repo) | TokenGuard 2027 Pro (`$29.99` · `$14.99` Launch) |
| :--- | :--- | :--- |
| **Cost Modeling** | 13-model browser simulator (cache writes + long-context cliffs) | Offline HTML studio + live per-request metering on localhost |
| **Runtime Spend Cutoff** | Generates config JSON only (no local proxy server) | Runs `tokenguard-proxy.mjs` returning hard `HTTP 429` before upstream calls when USD cap or retry loop trips |
| **Session Log Forensics** | Manual drop of 1 `.jsonl` file in browser | `tokenguard-audit.mjs` batch-scans `~/.claude/projects/**/*.jsonl` & exports Markdown + CSV |
| **CI & Hooks** | Manual copy | Includes `budget-guard-hook.mjs`, GitHub Actions CI guard & `node --test` integration tests |

## Companion Developer Tools
- 🧩 **AgentRules Studio 2027** (Multi-IDE `CLAUDE.md` / `AGENTS.md` / Cursor `.mdc` sync): https://agent-rules-2027-977732096673.us-east1.run.app
- 🛡️ **MCPShield Studio 2027** (Local MCP & Claude Code static security auditor): https://singguge-cpu.github.io/mcpshield-2027/
- 💎 **Complete 2027 AI Engineering Suite (All 3 Pro Kits — `$39.99`)**: https://singguge.gumroad.com/l/ai-engineering-suite-2027

## License
MIT (Web Studio & Reproducible Benchmark).
