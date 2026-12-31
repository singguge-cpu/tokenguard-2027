#!/usr/bin/env node
/**
 * TokenGuard 2027 — Reproducible Local HTTP 429 Budget Circuit-Breaker Benchmark
 * Zero external dependencies (Node.js 18+).
 *
 * Run locally to verify exact official Dec 27, 2026 pricing math, long-context
 * pricing tiers (>100K Haiku 5.5 = 5x; >272K GPT-6 = 2x in / 1.5x out), hard
 * USD budget cutoff (HTTP 429 before forwarding to upstream), and identical
 * retry-loop cutoff:
 *
 *   node test/repro-budget-cap.mjs
 */
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

// Official Dec 27, 2026 USD per 1M token rates
// Sources:
//   Anthropic: https://platform.claude.com/docs/en/about-claude/pricing
//   OpenAI:    https://developers.openai.com/api/docs/pricing
//   Google:    https://ai.google.dev/gemini-api/docs/pricing
export const RATES_PER_1M = {
  'claude-opus-5-6':   { in: 4.00, out: 20.00, cw: 5.00,  cr: 0.20,  longAt: null,   inM: 1, outM: 1, cM: 1 },
  'claude-sonnet-5-6': { in: 2.00, out: 10.00, cw: 2.50,  cr: 0.10,  longAt: null,   inM: 1, outM: 1, cM: 1 },
  'claude-fable-5-2':  { in: 8.00, out: 40.00, cw: 10.00, cr: 0.20,  longAt: null,   inM: 1, outM: 1, cM: 1 },
  'claude-haiku-5-5':  { in: 0.10, out: 0.50,  cw: 0.125, cr: 0.01,  longAt: 100000, inM: 5, outM: 5, cM: 5 },
  'gpt-6.3-astra':     { in: 8.00, out: 40.00, cw: 10.00, cr: 0.40,  longAt: 272000, inM: 2, outM: 1.5, cM: 2 },
  'gpt-6.2-sol':       { in: 2.00, out: 10.00, cw: 2.50,  cr: 0.10,  longAt: 272000, inM: 2, outM: 1.5, cM: 2 },
  'gpt-6.1-terra':     { in: 1.00, out: 5.00,  cw: 1.25,  cr: 0.05,  longAt: 272000, inM: 2, outM: 1.5, cM: 2 },
  'gpt-6-luna':        { in: 0.10, out: 0.50,  cw: 0.125, cr: 0.01,  longAt: 272000, inM: 2, outM: 1.5, cM: 2 },
  'gemini-4-carbon':   { in: 4.00, out: 20.00, cw: 4.00,  cr: 0.20,  longAt: null,   inM: 1, outM: 1, cM: 1 },
  'gemini-3.8-flash':  { in: 0.75, out: 3.75,  cw: 0.75,  cr: 0.075, longAt: null,   inM: 1, outM: 1, cM: 1 }
};

const JAN_01_2027_MS = Date.parse('2027-01-01T00:00:00Z');
const JAN_12_2027_MS = Date.parse('2027-01-12T00:00:00Z');

export function resolveEffectiveRate(model, asOf = new Date()) {
  const m = String(model || '').toLowerCase();
  const matchedKey = RATES_PER_1M[m]
    ? m
    : (Object.keys(RATES_PER_1M).find((k) => m.includes(k)) || 'claude-sonnet-5-6');
  const base = { ...RATES_PER_1M[matchedKey] };
  const ts = asOf instanceof Date ? asOf.getTime() : Date.parse(asOf);
  if (matchedKey === 'gemini-3.8-flash' && ts >= JAN_01_2027_MS) {
    base.in = 1.50;
    base.out = 7.50;
    base.cw = 1.50;
    base.cr = 0.15;
  }
  if (matchedKey === 'gemini-4-carbon' && ts >= JAN_12_2027_MS) {
    base.cw = 5.00;
  }
  return base;
}

export function computeVerifiedCost(model, usage = {}, asOf = new Date()) {
  const rate = resolveEffectiveRate(model, asOf);
  const inTok = Number(usage.input_tokens || usage.prompt_tokens || 0);
  const cwTok = Number(usage.cache_creation_input_tokens || 0);
  const crTok = Number(usage.cache_read_input_tokens || usage.cached_tokens || 0);
  const outTok = Number(usage.output_tokens || usage.completion_tokens || 0);
  const totalIn = inTok + cwTok + crTok;
  const isLong = Boolean(rate.longAt && totalIn > rate.longAt);
  const inRate = isLong ? rate.in * rate.inM : rate.in;
  const cwRate = isLong ? rate.cw * rate.cM : rate.cw;
  const crRate = isLong ? rate.cr * rate.cM : rate.cr;
  const outRate = isLong ? rate.out * rate.outM : rate.out;
  const usd = (inTok * inRate + cwTok * cwRate + crTok * crRate + outTok * outRate) / 1_000_000;
  return { inTok, cwTok, crTok, outTok, isLong, usd };
}

function createCircuitBreakerProxy({ upstream, maxSessionUsd, maxDailyUsd, maxIdenticalRetries }) {
  const state = { sessionUsd: 0, dailyUsd: 0, forwarded: 0, blocked: 0, lastHash: '', repeatStreak: 0 };
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const rawBody = Buffer.concat(chunks);
    const bodyText = rawBody.toString('utf8');

    // Gate 1: Hard USD cap BEFORE forwarding upstream
    if (state.sessionUsd >= maxSessionUsd || state.dailyUsd >= maxDailyUsd) {
      state.blocked++;
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: {
          type: 'tokenguard_budget_exceeded',
          sessionUsd: Number(state.sessionUsd.toFixed(4)),
          dailyUsd: Number(state.dailyUsd.toFixed(4)),
          maxSessionUsd,
          maxDailyUsd
        }
      }));
      return;
    }

    // Gate 2: Identical retry-loop cutoff BEFORE forwarding upstream
    const hash = crypto.createHash('sha256').update(`${req.url}|${bodyText}`).digest('hex');
    if (bodyText.length > 0 && hash === state.lastHash) {
      state.repeatStreak++;
      if (state.repeatStreak > maxIdenticalRetries) {
        state.blocked++;
        res.writeHead(429, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: {
            type: 'tokenguard_retry_loop_detected',
            repeatStreak: state.repeatStreak,
            maxIdenticalRetries
          }
        }));
        return;
      }
    } else {
      state.lastHash = hash;
      state.repeatStreak = 1;
    }

    // Forward to upstream & meter exact returned usage
    const upRes = await fetch(`${upstream}${req.url}`, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body: rawBody
    });
    const upText = await upRes.text();
    state.forwarded++;
    try {
      const parsed = JSON.parse(upText);
      const calc = computeVerifiedCost(parsed.model, parsed.usage);
      state.sessionUsd += calc.usd;
      state.dailyUsd += calc.usd;
    } catch {}
    res.writeHead(upRes.status, { 'Content-Type': 'application/json' });
    res.end(upText);
  });
  return { server, state };
}

async function runBenchmark() {
  console.log('=== TokenGuard 2027 Reproducible Budget-Cap Benchmark ===');
  console.log(`Node.js ${process.version} | Date: ${new Date().toISOString()}\n`);

  // Mock upstream returning deterministic token usage per turn
  let upstreamHits = 0;
  const mockResponses = [
    // Turn 1: claude-opus-5-6 ($4 in, $5 5m cache write, $0.20 cache read, $20 out)
    // Expected: (20k*4 + 30k*5 + 50k*0.2 + 5k*20)/1e6 = $0.08 + $0.15 + $0.01 + $0.10 = $0.3400
    { model: 'claude-opus-5-6', usage: { input_tokens: 20000, cache_creation_input_tokens: 30000, cache_read_input_tokens: 50000, output_tokens: 5000 } },
    // Turn 2: gpt-6.2-sol LONG CONTEXT (>272K input -> 2x input $4/1M, 1.5x output $15/1M)
    // Expected: (280k*4 + 2k*15)/1e6 = $1.12 + $0.03 = $1.1500
    { model: 'gpt-6.2-sol', usage: { prompt_tokens: 280000, completion_tokens: 2000 } }
  ];

  const upstream = http.createServer((req, res) => {
    const idx = upstreamHits++;
    const payload = mockResponses[idx] || { model: 'claude-haiku-5-5', usage: { input_tokens: 1000, output_tokens: 200 } };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
  });
  await new Promise((r) => upstream.listen(0, '127.0.0.1', r));
  const upUrl = `http://127.0.0.1:${upstream.address().port}`;

  // Scenario 1: Hard USD Budget Cap ($0.50 session / $1.00 daily)
  const p1 = createCircuitBreakerProxy({ upstream: upUrl, maxSessionUsd: 0.50, maxDailyUsd: 1.00, maxIdenticalRetries: 10 });
  await new Promise((r) => p1.server.listen(0, '127.0.0.1', r));
  const p1Url = `http://127.0.0.1:${p1.server.address().port}`;

  const r1 = await fetch(`${p1Url}/v1/messages`, { method: 'POST', body: JSON.stringify({ step: 1 }) });
  assert.equal(r1.status, 200, 'Turn 1 should pass');
  assert.ok(Math.abs(p1.state.sessionUsd - 0.34) < 1e-6, `Expected $0.3400, got ${p1.state.sessionUsd}`);
  console.log(`[PASS] Turn 1 (claude-opus-5-6 w/ 5m cache write+read): HTTP ${r1.status} | Cost = $0.3400 | Cumulative = $${p1.state.sessionUsd.toFixed(4)}`);

  const r2 = await fetch(`${p1Url}/v1/responses`, { method: 'POST', body: JSON.stringify({ step: 2 }) });
  assert.equal(r2.status, 200, 'Turn 2 should pass and trip budget afterward');
  assert.ok(Math.abs(p1.state.sessionUsd - 1.49) < 1e-6, `Expected $1.4900, got ${p1.state.sessionUsd}`);
  console.log(`[PASS] Turn 2 (gpt-6.2-sol 280K >272K long-context 2x/1.5x): HTTP ${r2.status} | Cost = $1.1500 | Cumulative = $${p1.state.sessionUsd.toFixed(4)}`);

  const hitsBeforeBlock = upstreamHits;
  const r3 = await fetch(`${p1Url}/v1/messages`, { method: 'POST', body: JSON.stringify({ step: 3 }) });
  const j3 = await r3.json();
  assert.equal(r3.status, 429, 'Turn 3 MUST be blocked with HTTP 429');
  assert.equal(j3.error.type, 'tokenguard_budget_exceeded');
  assert.equal(upstreamHits, hitsBeforeBlock, 'Upstream API MUST NOT receive Turn 3');
  console.log(`[PASS] Turn 3 (over $0.50 session / $1.00 daily cap): HTTP ${r3.status} (${j3.error.type}) | Upstream hits leaked = 0`);

  // Scenario 2: Claude Haiku 5.5 >100K 5x jump check
  const haikuShort = computeVerifiedCost('claude-haiku-5-5', { input_tokens: 90000, output_tokens: 1000 });
  const haikuLong = computeVerifiedCost('claude-haiku-5-5', { input_tokens: 120000, output_tokens: 1000 });
  assert.equal(haikuShort.isLong, false);
  assert.equal(haikuLong.isLong, true);
  assert.ok(Math.abs(haikuLong.usd - 0.0625) < 1e-6, `Expected $0.0625, got ${haikuLong.usd}`);
  console.log(`[PASS] Claude Haiku 5.5 >100K 5x tier verified: 90K=$${haikuShort.usd.toFixed(4)} vs 120K=$${haikuLong.usd.toFixed(4)} (5x multiplier active)`);

  // Scenario 3: Identical Retry-Loop Cutoff (maxIdenticalRetries = 3)
  const p2 = createCircuitBreakerProxy({ upstream: upUrl, maxSessionUsd: 100, maxDailyUsd: 100, maxIdenticalRetries: 3 });
  await new Promise((r) => p2.server.listen(0, '127.0.0.1', r));
  const p2Url = `http://127.0.0.1:${p2.server.address().port}`;
  const loopBody = JSON.stringify({ prompt: 'fix failing test loop' });
  const hitsStartLoop = upstreamHits;
  for (let i = 1; i <= 3; i++) {
    const rr = await fetch(`${p2Url}/v1/messages`, { method: 'POST', body: loopBody });
    assert.equal(rr.status, 200, `Retry ${i} within threshold should pass`);
  }
  const rLoopTrip = await fetch(`${p2Url}/v1/messages`, { method: 'POST', body: loopBody });
  const jLoopTrip = await rLoopTrip.json();
  assert.equal(rLoopTrip.status, 429, '4th identical prompt MUST return HTTP 429');
  assert.equal(jLoopTrip.error.type, 'tokenguard_retry_loop_detected');
  assert.equal(upstreamHits - hitsStartLoop, 3, 'Upstream must stop at exactly 3 calls');
  console.log(`[PASS] Identical Retry Loop (limit=3): 4th call blocked with HTTP ${rLoopTrip.status} (${jLoopTrip.error.type}) | Upstream calls = 3`);

  // Scenario 4: Date-aware 2027 Gemini Rate Transitions (Jan 1 & Jan 12, 2027)
  const flashDec31 = computeVerifiedCost('gemini-3.8-flash', { input_tokens: 100000, output_tokens: 20000 }, '2026-12-31T23:59:59Z');
  const flashJan01 = computeVerifiedCost('gemini-3.8-flash', { input_tokens: 100000, output_tokens: 20000 }, '2027-01-01T00:00:00Z');
  assert.ok(Math.abs(flashDec31.usd - 0.15) < 1e-6, `Expected Dec 31 $0.1500, got ${flashDec31.usd}`);
  assert.ok(Math.abs(flashJan01.usd - 0.30) < 1e-6, `Expected Jan 1 $0.3000, got ${flashJan01.usd}`);
  const g4Jan11 = computeVerifiedCost('gemini-4-carbon', { cache_creation_input_tokens: 100000 }, '2027-01-11T23:59:59Z');
  const g4Jan12 = computeVerifiedCost('gemini-4-carbon', { cache_creation_input_tokens: 100000 }, '2027-01-12T00:00:00Z');
  assert.ok(Math.abs(g4Jan11.usd - 0.40) < 1e-6, `Expected Jan 11 $0.4000, got ${g4Jan11.usd}`);
  assert.ok(Math.abs(g4Jan12.usd - 0.50) < 1e-6, `Expected Jan 12 $0.5000, got ${g4Jan12.usd}`);
  console.log(`[PASS] Date-aware 2027 Gemini transitions: gemini-3.8-flash Dec 31=$${flashDec31.usd.toFixed(4)} -> Jan 1=$${flashJan01.usd.toFixed(4)} (2x); gemini-4-carbon cache write Jan 11=$${g4Jan11.usd.toFixed(4)} -> Jan 12=$${g4Jan12.usd.toFixed(4)} (1.25x)`);

  p1.server.close();
  p2.server.close();
  upstream.close();
  console.log('\nALL 6 REPRODUCIBLE ASSERTIONS PASSED (exit 0).');
}

runBenchmark().catch((err) => {
  console.error('BENCHMARK FAILED:', err);
  process.exit(1);
});
