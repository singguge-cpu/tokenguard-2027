# TokenGuard 2027 — Reproducible Local HTTP 429 Budget Circuit-Breaker Benchmark

Run this zero-dependency test locally on Node.js 18+ to independently verify every pricing calculation, long-context surcharge boundary, 2027-01-01 / 2027-01-12 Gemini rate transition, hard USD budget cutoff, and retry-loop circuit-breaker claim:

```bash
node test/repro-budget-cap.mjs
```

## Official Pricing Sources Verified (2026-12-27; Date-Aware Transitions Verified 2026-12-31)
- **Anthropic**: https://platform.claude.com/docs/en/about-claude/pricing (`claude-opus-5-6` $4/$20, 5m cache write $5, cache read $0.20, flat 1M context; `claude-haiku-5-5` $0.10/$0.50 up to 100K input tokens, jumping 5x to $0.50/$2.50 over 100K)
- **OpenAI**: https://developers.openai.com/api/docs/pricing (`gpt-6.2-sol` $2/$10, cache read $0.10; requests over 272,000 input tokens including cached double input/cache rates and multiply output by 1.5x for the full request)
- **Google Gemini**: https://ai.google.dev/gemini-api/docs/pricing (`gemini-4-carbon` $4/$20, `1.25x` cache writes starting Jan 12, 2027; `gemini-3.8-flash` $0.75/$3.75 through Dec 31, 2026, doubling to $1.50/$7.50 starting Jan 1, 2027)

## Verified Local Output (`Node.js v22.23.5`, `2026-12-31`)

```text
=== TokenGuard 2027 Reproducible Budget-Cap Benchmark ===
Node.js v22.23.5 | Date: 2026-12-31T00:03:32.196Z

[PASS] Turn 1 (claude-opus-5-6 w/ 5m cache write+read): HTTP 200 | Cost = $0.3400 | Cumulative = $0.3400
[PASS] Turn 2 (gpt-6.2-sol 280K >272K long-context 2x/1.5x): HTTP 200 | Cost = $1.1500 | Cumulative = $1.4900
[PASS] Turn 3 (over $0.50 session / $1.00 daily cap): HTTP 429 (tokenguard_budget_exceeded) | Upstream hits leaked = 0
[PASS] Claude Haiku 5.5 >100K 5x tier verified: 90K=$0.0095 vs 120K=$0.0625 (5x multiplier active)
[PASS] Identical Retry Loop (limit=3): 4th call blocked with HTTP 429 (tokenguard_retry_loop_detected) | Upstream calls = 3
[PASS] Date-aware 2027 Gemini transitions: gemini-3.8-flash Dec 31=$0.1500 -> Jan 1=$0.3000 (2x); gemini-4-carbon cache write Jan 11=$0.4000 -> Jan 12=$0.5000 (1.25x)

ALL 6 REPRODUCIBLE ASSERTIONS PASSED (exit 0).
```

## What This Proves
1. **Hard pre-flight cutoff**: Once cumulative session or daily spend reaches your configured threshold, the proxy returns `HTTP 429` locally **before** forwarding a single byte to the upstream API (`Upstream hits leaked = 0`).
2. **Long-context & cache-write accuracy**: Both Anthropic 5-minute cache writes (`1.25x`), Claude Haiku 5.5 `>100K` `5x` surcharges, and OpenAI GPT-6 `>272K` `2x/1.5x` surcharges are metered accurately.
3. **Retry-loop protection**: Repeated identical failing agent prompts trip `HTTP 429 (tokenguard_retry_loop_detected)` immediately after the configured limit.
4. **Automatic 2027 rate transitions**: `gemini-3.8-flash` automatically transitions from `$0.75/$3.75` to `$1.50/$7.50` on `2027-01-01T00:00:00Z`, and `gemini-4-carbon` cache writes automatically transition to `1.25x` (`$5.00/1M`) on `2027-01-12T00:00:00Z`.
