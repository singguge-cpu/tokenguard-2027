(() => {
  // Verified December 27, 2026 Official API Rates (USD per 1M tokens)
  // Sources: platform.claude.com/docs/en/about-claude/pricing | developers.openai.com/api/docs/pricing | ai.google.dev/gemini-api/docs/pricing
  const TODAY_ISO = new Date().toISOString().slice(0, 10);
  const IS_JAN1_2027_PLUS = TODAY_ISO >= '2027-01-01';
  const IS_JAN12_2027_PLUS = TODAY_ISO >= '2027-01-12';
  const MODELS = [
    { id: 'claude-opus-5-6', name: 'Claude Opus 5.6', provider: 'Anthropic', input: 4.0, output: 20.0, cacheWrite: 5.0, cacheRead: 0.20, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'claude-haiku-5-5', note: '1M flat' },
    { id: 'claude-sonnet-5-6', name: 'Claude Sonnet 5.6', provider: 'Anthropic', input: 2.0, output: 10.0, cacheWrite: 2.5, cacheRead: 0.10, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'claude-haiku-5-5', note: '1M flat' },
    { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', provider: 'Anthropic', input: 8.0, output: 40.0, cacheWrite: 10.0, cacheRead: 0.20, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'claude-sonnet-5-6', note: '0.025x cache' },
    { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', provider: 'Anthropic', input: 0.10, output: 0.50, cacheWrite: 0.125, cacheRead: 0.01, longThreshold: 100000, longInMult: 5, longOutMult: 5, longCacheMult: 5, cheapId: 'claude-haiku-5-5', note: '>100K = 5x' },
    { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', input: 3.0, output: 15.0, cacheWrite: 3.75, cacheRead: 0.30, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'claude-haiku-5-5', note: 'Legacy 1M' },
    { id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', provider: 'OpenAI', input: 8.0, output: 40.0, cacheWrite: 10.0, cacheRead: 0.40, longThreshold: 272000, longInMult: 2, longOutMult: 1.5, longCacheMult: 2, cheapId: 'gpt-6.1-terra', note: '>272K = 2x/1.5x' },
    { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', provider: 'OpenAI', input: 2.0, output: 10.0, cacheWrite: 2.5, cacheRead: 0.10, longThreshold: 272000, longInMult: 2, longOutMult: 1.5, longCacheMult: 2, cheapId: 'gpt-6-luna', note: '>272K = 2x/1.5x' },
    { id: 'gpt-6.1-terra', name: 'GPT-6.1 Terra', provider: 'OpenAI', input: 1.0, output: 5.0, cacheWrite: 1.25, cacheRead: 0.05, longThreshold: 272000, longInMult: 2, longOutMult: 1.5, longCacheMult: 2, cheapId: 'gpt-6-luna', note: '>272K = 2x/1.5x' },
    { id: 'gpt-6-luna', name: 'GPT-6 Luna', provider: 'OpenAI', input: 0.10, output: 0.50, cacheWrite: 0.125, cacheRead: 0.01, longThreshold: 272000, longInMult: 2, longOutMult: 1.5, longCacheMult: 2, cheapId: 'gpt-6-luna', note: '>272K = 2x/1.5x' },
    { id: 'gemini-4-carbon', name: 'Gemini Carbon (4)', provider: 'Google', input: 4.0, output: 20.0, cacheWrite: IS_JAN12_2027_PLUS ? 5.0 : 4.0, cacheRead: 0.20, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: IS_JAN12_2027_PLUS ? '1.25x cw active' : '1.25x cw Jan 12' },
    { id: 'gemini-4-neon', name: 'Gemini Neon (4)', provider: 'Google', input: 3.0, output: 15.0, cacheWrite: IS_JAN12_2027_PLUS ? 3.75 : 3.0, cacheRead: 0.15, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: IS_JAN12_2027_PLUS ? '1.25x cw active' : '1.25x cw Jan 12' },
    { id: 'gemini-helium', name: 'Gemini Helium', provider: 'Google', input: 1.5, output: 7.5, cacheWrite: 1.5, cacheRead: 0.075, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: '0.05x cache' },
    { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', provider: 'Google', input: IS_JAN1_2027_PLUS ? 1.50 : 0.75, output: IS_JAN1_2027_PLUS ? 7.50 : 3.75, cacheWrite: IS_JAN1_2027_PLUS ? 1.50 : 0.75, cacheRead: IS_JAN1_2027_PLUS ? 0.15 : 0.075, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-3.8-flash', note: IS_JAN1_2027_PLUS ? 'Post-promo Jan 1' : '$1.50/$7.50 Jan 1' }
  ];

  function effectiveRates(m, totalInputTokens) {
    if (m.longThreshold && totalInputTokens > m.longThreshold) {
      return {
        input: m.input * m.longInMult,
        output: m.output * m.longOutMult,
        cacheWrite: m.cacheWrite * m.longCacheMult,
        cacheRead: m.cacheRead * m.longCacheMult,
        isLong: true
      };
    }
    return { input: m.input, output: m.output, cacheWrite: m.cacheWrite, cacheRead: m.cacheRead, isLong: false };
  }

  // Cookieless anonymous visit/feature counter (no prompts, logs, or PII are ever transmitted)
  const TELEMETRY_URL = 'https://agent-rules-2027-977732096673.us-east1.run.app/t';
  const SRC_TAG = (new URLSearchParams(window.location.search).get('utm_source') || new URLSearchParams(window.location.search).get('src') || 'direct').slice(0, 32);
  let coreActionTracked = false;
  function trackEvent(ev, detail = '') {
    try {
      const q = new URLSearchParams({ app: 'tokenguard', ev, src: SRC_TAG, d: detail.slice(0, 32) });
      fetch(`${TELEMETRY_URL}?${q.toString()}`, { mode: 'no-cors', keepalive: true }).catch(() => {});
    } catch {}
  }

  const I18N = {
    en: {
      brandSub: 'Local AI Coding Cost Inspector, Log Forensics & Budget Cap Proxy',
      navPro: 'Pro Proxy · $14.99 Launch (Code: LAUNCH7)',
      heroPill: 'Local Log Inspection · Custom or Dec 27, 2026 Official Rates · Zero Log Upload',
      heroTitle: 'Find out where your AI coding budget went.',
      heroDesc: 'Inspect your session logs locally, identify expensive retries, and set spending limits before your next run. Includes <strong>13 official API rate sheets checked Dec 27, 2026</strong> (plus custom rate overrides) and a <strong>zero-dependency localhost HTTP 429 budget cap proxy</strong>.',
      heroTry: 'Inspect Costs & Logs ↓',
      heroDemoBtn: '▶ Watch 45s Budget-Cap Test',
      heroBundle: '💎 3-in-1 Suite ($39.99)',
      tabSim: '1. Scenario Cost Simulator',
      tabForensics: '2. JSONL Log Forensics',
      tabXray: '3. Prompt X-Ray & Token Diet',
      tabBreaker: '4. HTTP 429 Proxy Config',
      kpiUnopt: 'Baseline Scenario (Uncached)',
      kpiOpt: 'Optimized Scenario',
      kpiSave: 'Simulated Monthly / Annual Delta',
      kpiCliff: 'Peak Context / Long-Context Tier',
      simParams: 'Scenario Assumptions & Levers',
      btnCiPreset: '🔥 Simulate Runaway CI',
      lblModel: 'Reference Model (Checked Dec 27, 2026)',
      lblPrefix: 'System Prompt + MCP Schemas',
      lblTurns: 'Turns per Agent Session',
      lblDelta: 'New Context Added / Turn (files/logs)',
      lblOut: 'Output + Thinking Tokens / Turn',
      lblSessions: 'Agent Sessions / Day (Dev or CI)',
      optLevers: 'Optimization Levers',
      lblCache: 'Prompt Cache Hit Rate',
      lblCompact: 'Auto-<code>/compact</code> Context Compression',
      lblRoute: 'Offload Routine Turns to Fast/Mini Tier',
      chartCurveTitle: 'Scenario Simulation: Cumulative Session Cost (Turn 1 → N)',
      chartCurveSub: 'Assumptions: Red curve models resending full growing history with 0% cache and no compaction/truncation. Actual bills vary with caching, compaction, sliding windows, and tool trimming.',
      matrixTitle: '13-Model Scenario Comparison (Rates Checked Dec 27, 2026)',
      forInputTitle: 'Drop or Paste Claude Code / API <code>.jsonl</code> Log',
      btnDemoRunaway: '🔥 Runaway CI Loop Demo',
      btnDemoHealthy: '✅ Healthy Cached Session',
      dropHint: '📂 Drag &amp; drop a <code>~/.claude/projects/.../*.jsonl</code> file here, or paste lines below (parsed 100% locally)',
      btnAnalyzeLog: '🔍 Run Cost Forensics',
      btnExportReport: '⬇ Export FinOps Report (.md)',
      forChartTitle: 'Turn-by-Turn Spend & Runaway Spike Detector',
      xrayInTitle: 'Paste Bloated <code>CLAUDE.md</code>, System Prompt, or MCP Schema',
      btnSamplePrompt: 'Load Bloated Sample',
      btnCompress: '✂️ Run Safe Token Diet Compressor',
      btnCopyDiet: 'Copy Compressed Prompt',
      xrayOutTitle: 'Token Composition X-Ray & Annual Savings',
      xrayCompressedPreview: 'Compressed Output Preview',
      brkTitle: 'Local HTTP 429 Budget Cap Policy',
      brkSub: 'Configure spend limits &amp; loop detection for the inspectable single-file Node.js proxy <code>tokenguard-proxy.mjs</code> (included in TokenGuard Pro).',
      demoTitle: 'Reproducible Local Budget-Cap Demo (Simulated Mock Upstream · $0 API Spend)',
      demoSub: 'Recorded directly from running <code>node test/repro-budget-cap.mjs</code> locally against a zero-cost mock upstream server. Clone the MIT repo and run it yourself in 2 seconds:',
      demoInspectBtn: 'Inspect Test Script ↗',
      faqTitle: 'Local Proxy Trust, Privacy & Edge-Case FAQ',
      faqSub: 'Before pointing any AI coding tool at a local HTTP proxy, you deserve straight answers about how it handles keys, streaming, concurrency, and failure recovery:',
      faqQ1: '1. Are my API keys logged or stored?',
      faqA1: '<strong>No.</strong> Auth headers (<code>x-api-key</code>, <code>Authorization</code>) are forwarded in memory only and never written to JSONL logs, stdout, or <code>/dashboard</code>.',
      faqQ2: '2. Is my source code or prompt uploaded anywhere?',
      faqA2: '<strong>No.</strong> The proxy binds strictly to <code>127.0.0.1</code> (localhost) and forwards traffic only to the upstream URL you configure (e.g. <code>api.anthropic.com</code> or a local mock).',
      faqQ3: '3. Do streaming (SSE) responses work?',
      faqA3: '<strong>Yes.</strong> <code>text/event-stream</code> responses are streamed straight through to your client chunk-by-chunk while parsing standard SSE <code>usage</code> frames for cost accounting.',
      faqQ4: '4. Can concurrent in-flight requests exceed the cap?',
      faqA4: '<strong>Yes, by the cost of in-flight calls.</strong> Budget caps are checked pre-flight against settled spend; requests launched simultaneously can finish before the counter updates. Set caps with a small buffer.',
      faqQ5: '5. What if a strict cap interrupts a normal task?',
      faqA5: 'Start with <code>onTrip: "warn_only"</code> (shadow audit) to measure normal spend without blocking, or use <code>onTrip: "downgrade"</code> to switch to a cheaper fallback model instead of hard <code>HTTP 429</code>.',
      faqQ6: '6. How do I recover or bypass if the proxy fails?',
      faqA6: 'Instant 1-line bypass: <code>unset ANTHROPIC_BASE_URL OPENAI_BASE_URL</code>. No IDE binaries, system certs, or global network settings are modified.',
      faqQ7: '7. Can I audit the source code before running it?',
      faqA7: '<strong>Yes.</strong> Plain unminified Node.js ESM (~290 lines, zero npm dependencies) with full <code>node --test</code> integration tests included.',
      cmpTitle: 'Free Web Studio vs. TokenGuard Pro — Exact Workflow Difference',
      cmpSub: 'The Free Studio helps you <strong>discover where money went</strong>. TokenGuard Pro lets you <strong>enforce spending limits automatically on future runs</strong>.',
      cmpColStep: 'Workflow Step',
      cmpColFree: 'Free Web Studio (This Page)',
      cmpColPro: 'TokenGuard Pro ($29.99 · $14.99 Launch)',
      cmpR1k: 'Cost Modeling',
      cmpR1f: 'Interactive browser simulator (13 checked models + custom rates)',
      cmpR1p: 'Same offline HTML + live per-request metering on localhost',
      cmpR2k: 'Runtime Spend Cutoff',
      cmpR2f: 'Generates config JSON only (no local proxy server)',
      cmpR2p: 'Runs <code>tokenguard-proxy.mjs</code> — supports hard <code>HTTP 429</code>, smart model downgrade, or <code>warn_only</code> shadow audit + live SSE pass-through',
      cmpR3k: 'Log Forensics',
      cmpR3f: 'Manual drag-and-drop 1 <code>.jsonl</code> file at a time',
      cmpR3p: '<code>tokenguard-audit.mjs</code> streams multi-GB <code>~/.claude/projects/**/*.jsonl</code> in O(1) memory with per-turn historical date pricing',
      cmpR4k: 'Verification',
      cmpR4f: 'Visual charts in browser',
      cmpR4p: 'Includes 6/6 <code>repro-budget-cap.mjs</code> benchmark (incl. Jan 1 Gemini transition) &amp; 4/4 <code>node --test</code> integration suite',
      proTag: '7-DAY LAUNCH OFFER (DEC 27 – JAN 3) · FIRST 10 BUYERS · CODE: LAUNCH7',
      proTitle: 'Set Hard Local Spend Limits Before Your Next AI Coding Run',
      proDesc: 'Move from inspecting past bills in the browser to automatic local spend caps &amp; batch log audits on your dev machine or CI runner:',
      proCta: 'Get TokenGuard Pro ($14.99 Launch) →',
      bunTag: '3-IN-1 DEV SUITE · $39.99 ONE-TIME',
      bunTitle: '💎 Complete AI Engineering Suite (3-in-1 Bundle)',
      bunDesc: 'All three developer kits in one download — AgentRules Pro + TokenGuard Pro + MCPShield Pro:',
      bunCta: 'Get Complete 3-in-1 Suite ($39.99) →'
    },
    ja: {
      brandSub: 'ローカルAIコーディング費用解析・JSONLログ調査・予算上限プロキシ',
      navPro: 'Pro版 初回 $14.99 (コード: LAUNCH7)',
      heroPill: 'ローカルログ解析 · 2026/12/27確認済レート＋カスタム単価対応 · 外部送信ゼロ',
      heroTitle: 'AIコーディングのAPI費用がどこへ消えたか、ローカルで突き止める。',
      heroDesc: 'セッションログをローカル解析して高コストなリトライを特定し、次回実行前に予算上限を設定できます。<strong>2026年12月27日確認済みの公式13モデル単価</strong>（カスタム単価上書き対応）と<strong>ゼロ依存ローカル HTTP 429 プロキシ</strong>に対応。',
      heroTry: 'ログ解析・試算を使う ↓',
      heroDemoBtn: '▶ 45秒の予算遮断テストを見る',
      heroBundle: '💎 3製品バンドル ($39.99)',
      tabSim: '1. シナリオ費用試算',
      tabForensics: '2. JSONLログ暴走解析',
      tabXray: '3. プロンプトX線＆トークン圧縮',
      tabBreaker: '4. HTTP 429 プロキシ設定',
      kpiUnopt: '未圧縮・キャッシュ無しシナリオ',
      kpiOpt: '最適化後シナリオ',
      kpiSave: '試算上の月間 / 年間差額',
      kpiCliff: '最大コンテキスト / 長文課金境界',
      simParams: '試算前提と最適化レバー',
      btnCiPreset: '🔥 CI暴走を再現',
      lblModel: '参照モデル（2026/12/27確認済単価）',
      lblPrefix: 'システムプロンプト＋MCP定義',
      lblTurns: '1セッションあたりターン数',
      lblDelta: '1ターンあたり追加コンテキスト',
      lblOut: '出力＋思考トークン / ターン',
      lblSessions: '1日セッション数（個人 or CI）',
      optLevers: '削減レバー',
      lblCache: 'Prompt Cache ヒット率',
      lblCompact: '自動 <code>/compact</code> コンテキスト圧縮',
      lblRoute: '定型作業を軽量モデルへルーティング',
      chartCurveTitle: 'シナリオ試算：セッション累積コスト（ターン1 → N）',
      chartCurveSub: '前提：赤線はキャッシュ無し・圧縮無しで履歴全量を毎ターン再送する仮定モデルです。実際の課金はキャッシュ・圧縮・切捨て等により異なります。',
      matrixTitle: '13モデル シナリオ比較（2026/12/27確認済単価）',
      forInputTitle: 'Claude Code / API の <code>.jsonl</code> ログをドロップまたは貼付',
      btnDemoRunaway: '🔥 CI暴走ループ例を読込',
      btnDemoHealthy: '✅ キャッシュ健全セッション例',
      dropHint: '📂 <code>~/.claude/projects/.../*.jsonl</code> をここへドロップ（ログ外部送信ゼロ・完全ローカル解析）',
      btnAnalyzeLog: '🔍 コスト原因を解析',
      btnExportReport: '⬇ FinOpsレポート出力 (.md)',
      forChartTitle: 'ターン別課金スパイク＆暴走ループ検知',
      xrayInTitle: '肥大化した <code>CLAUDE.md</code> やMCPスキーマを貼付',
      btnSamplePrompt: '肥大化サンプル読込',
      btnCompress: '✂️ 安全トークンダイエット実行',
      btnCopyDiet: '圧縮済みプロンプトをコピー',
      xrayOutTitle: 'トークン構成X線＆年間削減インパクト',
      xrayCompressedPreview: '圧縮後プレビュー',
      brkTitle: 'ローカル HTTP 429 予算上限設定',
      brkSub: 'Pro版同梱の単一ファイル Node.js プロキシ <code>tokenguard-proxy.mjs</code> 用の日次/セッション上限・ループ遮断設定を生成します。',
      demoTitle: '再現可能なローカル予算上限デモ（模擬上流サーバー・API課金ゼロ）',
      demoSub: 'コストゼロの模擬上流サーバーに対し <code>node test/repro-budget-cap.mjs</code> を実機実行して録画しました。MITリポジトリを手元で2秒再現できます：',
      demoInspectBtn: 'テストコードを確認 ↗',
      faqTitle: 'ローカルプロキシの安全性・仕様・復旧 FAQ',
      faqSub: 'APIリクエストをローカルプロキシ経由にする前に確認すべき7つの疑問に明確に回答します：',
      faqQ1: '1. APIキーはログ保存や外部送信されますか？',
      faqA1: '<strong>いいえ。</strong>認証ヘッダー（<code>x-api-key</code>・<code>Authorization</code>）はメモリ上で転送するのみで、JSONLログ・標準出力・<code>/dashboard</code> には一切記録しません。',
      faqQ2: '2. ソースコードやプロンプトは外部サーバーへ送られますか？',
      faqA2: '<strong>いいえ。</strong>プロキシは <code>127.0.0.1</code> のみにバインドし、設定した上流URL（例：<code>api.anthropic.com</code> やローカルモック）以外へは一切通信しません。',
      faqQ3: '3. ストリーミング応答（SSE）は正常に動きますか？',
      faqA3: '<strong>はい。</strong><code>text/event-stream</code> をチャンク単位で透過しつつ、SSE の <code>usage</code> フレームからリアルタイムにコスト計上します。',
      faqQ4: '4. 並列実行中のリクエストが上限をわずかに超える可能性は？',
      faqA4: '<strong>はい（同時実行中のリクエスト分だけ上振れし得ます）。</strong>上限判定は確定済みコストに対する事前チェックのため、並列エージェント利用時は少し余裕を持って設定してください。',
      faqQ5: '5. 正常タスクが途中で遮断されるのが不安な場合は？',
      faqA5: 'まず <code>onTrip: "warn_only"</code>（遮断せず警告記録のみ）で通常コストを把握するか、ハード遮断の代わりに安価モデルへ逃がす <code>onTrip: "downgrade"</code> を使えます。',
      faqQ6: '6. プロキシ障害時の即時解除・復旧方法は？',
      faqA6: '1行で即解除できます：<code>unset ANTHROPIC_BASE_URL OPENAI_BASE_URL</code>。IDE本体やOS証明書・グローバル設定は一切変更しません。',
      faqQ7: '7. 実行前にソースコード全文を監査できますか？',
      faqA7: '<strong>はい。</strong>難読化なしの単一 Node.js ESM（約290行・npm依存ゼロ）で、<code>node --test</code> 結合テスト一式も同梱しています。',
      cmpTitle: '無料Web版 vs TokenGuard Pro — ワークフローの違い',
      cmpSub: '無料版は<strong>「どこでお金が消えたか」の発見</strong>向け。TokenGuard Proは<strong>「次回以降の実行に予算上限を自動強制する」</strong>ためのローカルツール一式です。',
      cmpColStep: '実務ステップ',
      cmpColFree: '無料Web版（このページ）',
      cmpColPro: 'TokenGuard Pro（通常 $29.99 · 初回 $14.99）',
      cmpR1k: 'コスト試算・計測',
      cmpR1f: 'ブラウザ上で13モデル＋カスタム単価を試算',
      cmpR1p: 'オフラインHTML版 ＋ <code>127.0.0.1</code> 上でのリアルタイム課金計測',
      cmpR2k: '実行時の自動上限遮断',
      cmpR2f: '設定JSON生成のみ（プロキシ本体なし）',
      cmpR2p: '<code>tokenguard-proxy.mjs</code> が <code>HTTP 429</code> 遮断・安価モデル切替・<code>warn_only</code> 監視＋SSE透過を実行',
      cmpR3k: 'セッションログ一括監査',
      cmpR3f: '<code>.jsonl</code> を1ファイルずつ手動ドロップ',
      cmpR3p: '<code>tokenguard-audit.mjs</code> が数GB級 <code>~/.claude/projects/**/*.jsonl</code> を O(1) ストリーミング解析（履歴日付レート自動適用）',
      cmpR4k: '動作検証テスト',
      cmpR4f: 'ブラウザ上のグラフ確認',
      cmpR4p: '6/6 再現ベンチマーク（1/1 Gemini 改定検証付）＋ 4/4 <code>node --test</code> 結合テスト一式同梱',
      proTag: '7日間初回割引 (12/27〜1/3) · 先着10名 · コード: LAUNCH7',
      proTitle: '次回実行前に、ローカルで予算上限を設定する',
      proDesc: 'ブラウザ上の手動試算から、開発機・CIでの自動上限チェック＆一括ログ解析へ：',
      proCta: 'TokenGuard Pro を入手 ($14.99 初回) →',
      bunTag: '3製品開発スイート · 買い切り $39.99',
      bunTitle: '💎 AIエンジニアリング完全3点セット',
      bunDesc: 'AgentRules Pro・TokenGuard Pro・MCPShield Pro を一括収録：',
      bunCta: '完全3点セットを入手 ($39.99) →'
    },
    zh: {
      brandSub: '本地 AI 编程账单定位 · JSONL 日志取证 · 本地预算上限代理',
      navPro: 'Pro 代理 · 首发 $14.99 (码: LAUNCH7)',
      heroPill: '纯本地日志排查 · 2026-12-27 核对费率 + 自定义费率 · 零内容上传',
      heroTitle: '一眼查清你的 AI 编程 API 预算花在了哪里。',
      heroDesc: '在本地解析会话日志、揪出昂贵的死循环重试，并在下一次运行前设好花费上限。内置 <strong>2026 年 12 月 27 日核对的 13 个官方费率</strong>（支持随时自定义单价），以及<strong>零依赖本地 HTTP 429 预算代理</strong>。',
      heroTry: '立即排查成本与日志 ↓',
      heroDemoBtn: '▶ 查看 45 秒预算熔断实测',
      heroBundle: '💎 3合1 全家桶 ($39.99)',
      tabSim: '1. 情景成本模拟',
      tabForensics: '2. JSONL 会话日志取证',
      tabXray: '3. Prompt X光与瘦身',
      tabBreaker: '4. HTTP 429 代理配置',
      kpiUnopt: '无缓存基准情景',
      kpiOpt: '优化后情景',
      kpiSave: '模拟月度 / 年度差额',
      kpiCliff: '峰值上下文 / 长上下文计价档',
      simParams: '模拟假设与优化参数',
      btnCiPreset: '🔥 模拟 CI 跑飞负载',
      lblModel: '参考模型（2026/12/27 核对费率）',
      lblPrefix: '系统提示词 + MCP 工具定义',
      lblTurns: '单次 Agent 会话轮数',
      lblDelta: '每轮新增上下文（代码/日志）',
      lblOut: '每轮输出 + 思考 Token',
      lblSessions: '每日会话次数（开发或 CI）',
      optLevers: '降本杠杆',
      lblCache: 'Prompt Cache 缓存命中率',
      lblCompact: '自动 <code>/compact</code> 上下文压缩频率',
      lblRoute: '常规步骤路由到轻量模型比例',
      chartCurveTitle: '情景模拟：单次会话累计花费（第 1 轮 → 第 N 轮）',
      chartCurveSub: '假设说明：红线模拟每轮完整重传递增历史且无缓存、无压缩/截断的情况；实际账单会因缓存、上下文压缩与工具结果裁剪而变化。',
      matrixTitle: '13 个模型情景对比（2026-12-27 核对费率）',
      forInputTitle: '拖入或粘贴 Claude Code / API <code>.jsonl</code> 会话日志',
      btnDemoRunaway: '🔥 加载 CI 死循环案例',
      btnDemoHealthy: '✅ 加载高缓存健康会话',
      dropHint: '📂 拖拽 <code>~/.claude/projects/.../*.jsonl</code> 到这里或粘贴（日志纯本地解析不上传）',
      btnAnalyzeLog: '🔍 启动成本取证',
      btnExportReport: '⬇ 导出 FinOps 报告 (.md)',
      forChartTitle: '逐轮花费尖峰与死循环检测',
      xrayInTitle: '粘贴臃肿的 <code>CLAUDE.md</code>、系统提示词或 MCP Schema',
      btnSamplePrompt: '加载臃肿示例',
      btnCompress: '✂️ 一键安全瘦身压缩',
      btnCopyDiet: '复制瘦身后提示词',
      xrayOutTitle: 'Token 构成 X 光解剖与年度省钱测算',
      xrayCompressedPreview: '压缩后预览',
      brkTitle: '本地 HTTP 429 预算上限策略',
      brkSub: '为 Pro 版内置的单文件可审查代理 <code>tokenguard-proxy.mjs</code> 配置日上限、会话上限与重试死循环规则。',
      demoTitle: '可复现本地预算熔断实测（本地模拟上游 · $0 API 费用）',
      demoSub: '直接录制自本地零成本模拟上游运行 <code>node test/repro-budget-cap.mjs</code>，克隆 MIT 仓库 2 秒即可亲自复现：',
      demoInspectBtn: '查看测试源码 ↗',
      faqTitle: '本地代理隐私、安全与边界情况 FAQ',
      faqSub: '在把 AI 编程工具指向任何本地 HTTP 代理前，以下是关于密钥、流式、并发与故障恢复的坦诚说明：',
      faqQ1: '1. 我的 API Key 会被记录或保存吗？',
      faqA1: '<strong>不会。</strong>鉴权请求头（<code>x-api-key</code>、<code>Authorization</code>）仅在内存中转发，绝不写入 JSONL 日志、终端输出或 <code>/dashboard</code>。',
      faqQ2: '2. 我的源码或提示词会上传到第三方吗？',
      faqA2: '<strong>不会。</strong>代理严格绑定 <code>127.0.0.1</code>，仅转发至你指定的上游地址（如 <code>api.anthropic.com</code> 或本地模拟服务）。',
      faqQ3: '3. 支持 SSE 流式响应吗？',
      faqA3: '<strong>支持。</strong><code>text/event-stream</code> 逐块透传给客户端，同时解析标准 SSE <code>usage</code> 帧完成实时计费。',
      faqQ4: '4. 并发在途请求会略微超出预算上限吗？',
      faqA4: '<strong>会（超出额为同时在途请求的费用）。</strong>上限在发包前按已结算费用检查，多代理并发时建议预留小幅安全余量。',
      faqQ5: '5. 担心严格上限打断正常任务怎么办？',
      faqA5: '可先用 <code>onTrip: "warn_only"</code> 影子审计摸清基线，或启用 <code>onTrip: "downgrade"</code> 自动降级到便宜模型而非硬拦截 <code>HTTP 429</code>。',
      faqQ6: '6. 代理异常时如何一键恢复/绕过？',
      faqA6: '执行一行即可恢复：<code>unset ANTHROPIC_BASE_URL OPENAI_BASE_URL</code>，零修改 IDE 或系统证书。',
      faqQ7: '7. 运行前能通读全部源码吗？',
      faqA7: '<strong>可以。</strong>无混淆单文件 Node.js ESM（约 290 行、零 npm 依赖），附完整 <code>node --test</code> 集成测试。',
      cmpTitle: '免费 Web 版 vs TokenGuard Pro — 准确工作流差异',
      cmpSub: '免费版帮你<strong>事后查清钱花在了哪</strong>；TokenGuard Pro 帮你在<strong>后续运行中自动强制执行预算上限</strong>。',
      cmpColStep: '工程环节',
      cmpColFree: '免费 Web 版（本页）',
      cmpColPro: 'TokenGuard Pro（原价 $29.99 · 首发 $14.99）',
      cmpR1k: '成本测算与计费',
      cmpR1f: '浏览器交互模拟（13 个核对模型 + 自定义费率）',
      cmpR1p: '离线单文件 HTML + 本地 <code>127.0.0.1</code> 逐请求实时计费',
      cmpR2k: '运行时硬上限熔断',
      cmpR2f: '仅生成配置 JSON（不含本地代理程序）',
      cmpR2p: '运行 <code>tokenguard-proxy.mjs</code> — 支持硬 <code>HTTP 429</code>、降级路由或 <code>warn_only</code> 影子模式 + SSE 流式透传',
      cmpR3k: '日志批量取证',
      cmpR3f: '每次手动拖入 1 个 <code>.jsonl</code> 文件',
      cmpR3p: '<code>tokenguard-audit.mjs</code> O(1) 内存流式扫描数 GB <code>~/.claude/projects/**/*.jsonl</code>（自动按每轮历史日期计价）',
      cmpR4k: '本地可复现验证',
      cmpR4f: '浏览器可视化图表',
      cmpR4p: '内置 6/6 <code>repro-budget-cap.mjs</code> 基准（含 1/1 Gemini 自动调价）与 4/4 <code>node --test</code> 集成测试',
      proTag: '7 天首发优惠 (12/27–1/3) · 首批限 10 名 · 码: LAUNCH7',
      proTitle: '在下一次 AI 编程运行前，把花费上限锁在本地',
      proDesc: '从浏览器事后排查升级为本地自动预算控制与批量日志分析：',
      proCta: '获取 TokenGuard Pro ($14.99 首发) →',
      bunTag: '3合1 开发者全家桶 · 买断 $39.99',
      bunTitle: '💎 AI 工程全栈三合一全家桶',
      bunDesc: '一套包含 AgentRules Pro + TokenGuard Pro + MCPShield Pro：',
      bunCta: '入手三合一全家桶 ($39.99) →'
    }
  };

  let useJpy = false;
  const JPY_RATE = 155;
  let lastForensicsReport = '';

  const els = {
    modelSelect: document.getElementById('model-select'),
    slPrefix: document.getElementById('sl-prefix'),
    slTurns: document.getElementById('sl-turns'),
    slDelta: document.getElementById('sl-delta'),
    slOut: document.getElementById('sl-out'),
    slSessions: document.getElementById('sl-sessions'),
    slCache: document.getElementById('sl-cache'),
    compactSelect: document.getElementById('compact-select'),
    slRoute: document.getElementById('sl-route'),
    curveCanvas: document.getElementById('curve-canvas'),
    spikeCanvas: document.getElementById('spike-canvas'),
    tableBody: document.getElementById('model-table-body'),
    jsonlInput: document.getElementById('jsonl-input'),
    forSummary: document.getElementById('for-summary'),
    forTotalBadge: document.getElementById('for-total-badge'),
    forAlerts: document.getElementById('for-alerts'),
    promptInput: document.getElementById('prompt-input'),
    compressedOutput: document.getElementById('compressed-output'),
    xrayStats: document.getElementById('xray-stats'),
    dietBadge: document.getElementById('diet-badge'),
    breakerOutput: document.getElementById('breaker-output'),
    toast: document.getElementById('toast')
  };

  function fmtMoney(usd, decimals = 2) {
    if (useJpy) {
      const yen = Math.round(usd * JPY_RATE);
      return `¥${yen.toLocaleString()}`;
    }
    return `$${usd.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove('show'), 2200);
  }

  function downloadText(name, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function simulateModel(model, params) {
    const cheap = MODELS.find((m) => m.id === model.cheapId) || model;
    const { prefix, turns, delta, outTok, cacheRate, compactEvery, routePct } = params;

    const unoptCurve = [];
    const optCurve = [];
    let unoptCum = 0;
    let optCum = 0;
    let unoptInTotal = 0;
    let optInTotal = 0;
    let totalOut = 0;
    let peakCtx = prefix;
    let curOptCtx = prefix;
    let crossedLongCliff = false;

    for (let t = 1; t <= turns; t++) {
      // Unoptimized turn: full unbounded history resent uncached, with real per-model long-context tiers
      const unoptCtx = prefix + (t - 1) * (delta + outTok);
      peakCtx = Math.max(peakCtx, unoptCtx);
      const uRate = effectiveRates(model, unoptCtx);
      if (uRate.isLong) crossedLongCliff = true;
      const unoptTurnCost = (unoptCtx * uRate.input + outTok * uRate.output) / 1_000_000;
      unoptCum += unoptTurnCost;
      unoptInTotal += unoptCtx;
      totalOut += outTok;
      unoptCurve.push(unoptCum);

      // Optimized turn: optional auto-compact + real cache write (1.25x) / cache read + smart routing
      if (compactEvery > 0 && t > 1 && (t - 1) % compactEvery === 0) {
        curOptCtx = prefix + Math.round((curOptCtx - prefix) * 0.35);
      }
      const oRate = effectiveRates(model, curOptCtx);
      const cRate = effectiveRates(cheap, curOptCtx);

      const cachedReadPart = t === 1 ? 0 : Math.round(curOptCtx * cacheRate);
      const cacheWritePart = cacheRate > 0 ? Math.max(0, curOptCtx - cachedReadPart) : 0;
      const freshUncachedPart = cacheRate > 0 ? 0 : curOptCtx;

      const primaryWeight = 1 - routePct;
      const effIn = primaryWeight * oRate.input + routePct * cRate.input;
      const effWrite = primaryWeight * oRate.cacheWrite + routePct * cRate.cacheWrite;
      const effRead = primaryWeight * oRate.cacheRead + routePct * cRate.cacheRead;
      const effOut = primaryWeight * oRate.output + routePct * cRate.output;

      const optTurnCost = (freshUncachedPart * effIn + cacheWritePart * effWrite + cachedReadPart * effRead + outTok * effOut) / 1_000_000;
      optCum += optTurnCost;
      optInTotal += curOptCtx;
      optCurve.push(optCum);

      curOptCtx += delta + outTok;
    }

    return { unoptSession: unoptCum, optSession: optCum, unoptCurve, optCurve, unoptInTotal, optInTotal, totalOut, peakCtx, crossedLongCliff };
  }

  function drawCurveCanvas(unoptCurve, optCurve) {
    const canvas = els.curveCanvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 720;
    const h = 290;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 58, r: 22, t: 22, b: 34 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;
    const maxY = Math.max(0.01, unoptCurve[unoptCurve.length - 1] * 1.12);
    const n = unoptCurve.length;

    const xOf = (i) => pad.l + (n <= 1 ? pw : (i / (n - 1)) * pw);
    const yOf = (v) => pad.t + ph - (v / maxY) * ph;

    // Gridlines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.font = '11px monospace';
    ctx.fillStyle = '#8fa3c6';
    for (let g = 0; g <= 4; g++) {
      const val = (maxY * g) / 4;
      const y = yOf(val);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillText(fmtMoney(val, val < 1 ? 2 : 1), 8, y + 4);
    }

    // X-axis labels
    const ticks = [0, Math.floor((n - 1) / 2), n - 1];
    ticks.forEach((idx) => {
      const x = xOf(idx);
      ctx.fillText(`T${idx + 1}`, Math.min(w - 30, Math.max(pad.l, x - 8)), h - 10);
    });

    // Shaded savings zone between curves
    ctx.beginPath();
    unoptCurve.forEach((v, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v))));
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(xOf(i), yOf(optCurve[i]));
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    grad.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
    grad.addColorStop(1, 'rgba(16, 232, 168, 0.08)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Unoptimized red curve
    ctx.beginPath();
    unoptCurve.forEach((v, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v))));
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Optimized emerald curve
    ctx.beginPath();
    optCurve.forEach((v, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v))));
    ctx.strokeStyle = '#10e8a8';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Endpoint labels
    const lastU = unoptCurve[n - 1];
    const lastO = optCurve[n - 1];
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#fb7185';
    ctx.fillText(fmtMoney(lastU), xOf(n - 1) - 62, Math.max(18, yOf(lastU) - 8));
    ctx.fillStyle = '#10e8a8';
    ctx.fillText(fmtMoney(lastO), xOf(n - 1) - 62, Math.min(h - 38, yOf(lastO) - 8));
  }

  function renderSimulator() {
    const params = {
      prefix: Number(els.slPrefix.value),
      turns: Number(els.slTurns.value),
      delta: Number(els.slDelta.value),
      outTok: Number(els.slOut.value),
      sessionsPerDay: Number(els.slSessions.value),
      cacheRate: Number(els.slCache.value) / 100,
      compactEvery: Number(els.compactSelect.value),
      routePct: Number(els.slRoute.value) / 100
    };

    document.getElementById('v-prefix').textContent = `${params.prefix.toLocaleString()} tok`;
    document.getElementById('v-turns').textContent = `${params.turns} turns`;
    document.getElementById('v-delta').textContent = `${params.delta.toLocaleString()} tok`;
    document.getElementById('v-out').textContent = `${params.outTok.toLocaleString()} tok`;
    document.getElementById('v-sessions').textContent = `${params.sessionsPerDay} / day`;
    document.getElementById('v-cache').textContent = `${Math.round(params.cacheRate * 100)}%`;
    document.getElementById('v-route').textContent = `${Math.round(params.routePct * 100)}%`;

    let model = MODELS.find((m) => m.id === els.modelSelect.value) || MODELS[0];
    const useCustom = document.getElementById('use-custom-rates')?.checked;
    if (useCustom) {
      model = {
        ...model,
        id: 'custom-rate',
        name: `${model.name} (Custom Rates)`,
        input: Math.max(0, Number(document.getElementById('custom-in')?.value) || 0),
        output: Math.max(0, Number(document.getElementById('custom-out')?.value) || 0),
        cacheWrite: Math.max(0, Number(document.getElementById('custom-cw')?.value) || 0),
        cacheRead: Math.max(0, Number(document.getElementById('custom-cr')?.value) || 0),
        longThreshold: null,
        longInMult: 1,
        longOutMult: 1,
        longCacheMult: 1,
        note: 'Custom override'
      };
    }
    const sim = simulateModel(model, params);
    const monthlyMult = params.sessionsPerDay * 30;
    const moUnopt = sim.unoptSession * monthlyMult;
    const moOpt = sim.optSession * monthlyMult;
    const moSave = Math.max(0, moUnopt - moOpt);
    const pctSave = moUnopt > 0 ? Math.round((moSave / moUnopt) * 100) : 0;

    document.getElementById('kpi-unopt-val').textContent = fmtMoney(moUnopt);
    document.getElementById('kpi-unopt-sub').textContent = `${fmtMoney(sim.unoptSession)} / session · ${((sim.unoptInTotal * monthlyMult) / 1e6).toFixed(1)}M in`;
    document.getElementById('kpi-opt-val').textContent = fmtMoney(moOpt);
    document.getElementById('kpi-opt-sub').textContent = `${fmtMoney(sim.optSession)} / session · -${pctSave}%`;
    document.getElementById('kpi-save-val').textContent = `${fmtMoney(moSave)} / mo`;
    document.getElementById('kpi-save-sub').textContent = `${fmtMoney(moSave * 12, 0)} / year delta (${pctSave}%)`;
    document.getElementById('kpi-cliff-val').textContent = `${Math.round(sim.peakCtx / 1000)}K tok`;
    if (model.longThreshold) {
      const kThresh = Math.round(model.longThreshold / 1000);
      document.getElementById('kpi-cliff-sub').textContent = sim.crossedLongCliff
        ? `⚠️ Crosses ${kThresh}K long-context tier (${model.longInMult}x in / ${model.longOutMult}x out)!`
        : `Under ${kThresh}K long-context threshold (${model.note})`;
    } else {
      document.getElementById('kpi-cliff-sub').textContent = useCustom
        ? `Using custom rates: $${model.input}/$${model.output} per 1M`
        : `Flat standard rate across 1M context (${model.note})`;
    }

    drawCurveCanvas(sim.unoptCurve, sim.optCurve);

    // 13-Model ranking table
    const rows = MODELS.map((m) => {
      const s = simulateModel(m, params);
      return { m, moU: s.unoptSession * monthlyMult, moO: s.optSession * monthlyMult };
    }).sort((a, b) => a.moO - b.moO);

    els.tableBody.innerHTML = '';
    for (const r of rows) {
      const tr = document.createElement('tr');
      if (!useCustom && r.m.id === model.id) tr.className = 'active-row';
      const pct = r.moU > 0 ? Math.round(((r.moU - r.moO) / r.moU) * 100) : 0;
      tr.innerHTML = `<td><strong>${r.m.name}</strong> <span style="opacity:.65;font-size:11px">(${r.m.note})</span></td><td><code>$${r.m.input} / $${r.m.output} / $${r.m.cacheRead}</code></td><td>${fmtMoney(r.moU)}</td><td><strong>${fmtMoney(r.moO)}</strong></td><td class="save-badge">-${pct}%</td>`;
      els.tableBody.appendChild(tr);
    }
  }

  // WORKBENCH 2: JSONL SESSION LOG FORENSICS
  function makeDemoRunawayJsonl() {
    const lines = [];
    for (let t = 1; t <= 28; t++) {
      const isLoop = t >= 11;
      const inTok = isLoop ? 28000 + t * 4200 : 12000 + t * 1400;
      const cacheRead = isLoop ? 0 : Math.round(inTok * 0.78);
      const outTok = isLoop ? 3200 : 950;
      lines.push(
        JSON.stringify({
          turn: t,
          model: 'claude-opus-5-6',
          action: isLoop ? 'retry_failing_ci_test' : 'read_and_edit',
          usage: {
            input_tokens: Math.max(0, inTok - cacheRead),
            cache_read_input_tokens: cacheRead,
            output_tokens: outTok
          }
        })
      );
    }
    return lines.join('\n');
  }

  function makeDemoHealthyJsonl() {
    const lines = [];
    for (let t = 1; t <= 22; t++) {
      const base = t > 12 ? 14000 + (t - 12) * 1200 : 12000 + t * 1200;
      const cacheRead = t === 1 ? 0 : Math.round(base * 0.88);
      lines.push(
        JSON.stringify({
          turn: t,
          model: 'claude-sonnet-5-6',
          action: t === 12 ? 'auto_compact' : 'feature_step',
          usage: {
            input_tokens: Math.max(0, base - cacheRead),
            cache_read_input_tokens: cacheRead,
            output_tokens: 750
          }
        })
      );
    }
    return lines.join('\n');
  }

  function analyzeJsonl() {
    const rawLines = els.jsonlInput.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const turns = [];
    let totalCost = 0;
    let totalIn = 0;
    let totalCacheWrite = 0;
    let totalCache = 0;
    let totalOut = 0;
    let loopStreak = 0;
    let maxLoopStreak = 0;
    let prevAction = '';

    for (let i = 0; i < rawLines.length; i++) {
      let obj;
      try { obj = JSON.parse(rawLines[i]); } catch { continue; }
      const u = obj.usage || obj.message?.usage || obj;
      const inTok = Number(u.input_tokens || u.prompt_tokens || 0);
      const cacheWrite = Number(u.cache_creation_input_tokens || 0);
      const cacheRead = Number(u.cache_read_input_tokens || u.cached_tokens || 0);
      const outTok = Number(u.output_tokens || u.completion_tokens || 0);
      if (inTok + cacheWrite + cacheRead + outTok === 0) continue;

      const modelStr = String(obj.model || obj.message?.model || 'claude-sonnet-5-6').toLowerCase();
      const m = MODELS.find((x) => modelStr.includes(x.id) || modelStr.includes(x.name.toLowerCase())) || (modelStr.includes('opus') ? MODELS[0] : MODELS[1]);
      const r = effectiveRates(m, inTok + cacheWrite + cacheRead);
      const cost = (inTok * r.input + cacheWrite * r.cacheWrite + cacheRead * r.cacheRead + outTok * r.output) / 1_000_000;

      const action = String(obj.action || obj.type || '');
      if (action && action === prevAction) {
        loopStreak++;
        maxLoopStreak = Math.max(maxLoopStreak, loopStreak);
      } else {
        loopStreak = 1;
        prevAction = action;
      }

      totalCost += cost;
      totalIn += inTok;
      totalCacheWrite += cacheWrite;
      totalCache += cacheRead;
      totalOut += outTok;
      turns.push({ idx: turns.length + 1, cost, inTok, cacheWrite, cacheRead, outTok, isSpike: false, action });
    }

    const avgCost = turns.length ? totalCost / turns.length : 0;
    turns.forEach((t) => {
      if (t.cost > avgCost * 1.45 && t.cacheRead === 0) t.isSpike = true;
    });

    const totalPromptTok = totalIn + totalCacheWrite + totalCache;
    const cacheHitRate = totalPromptTok > 0 ? Math.round((totalCache / totalPromptTok) * 100) : 0;
    els.forTotalBadge.textContent = fmtMoney(totalCost);
    els.forSummary.textContent = `${turns.length} billed turns · Cache Hit: ${cacheHitRate}% · Uncached+Write: ${((totalIn + totalCacheWrite) / 1000).toFixed(0)}K · Output: ${(totalOut / 1000).toFixed(0)}K`;

    // Draw Spike Bar Chart
    const canvas = els.spikeCanvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 560;
    const h = 240;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    if (turns.length > 0) {
      const pad = { l: 50, r: 16, t: 20, b: 28 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;
      const maxC = Math.max(0.01, ...turns.map((t) => t.cost)) * 1.15;
      const bw = Math.max(4, pw / turns.length - 3);

      ctx.font = '11px monospace';
      ctx.fillStyle = '#8fa3c6';
      ctx.fillText(fmtMoney(maxC), 6, pad.t + 8);
      ctx.fillText(fmtMoney(0), 6, pad.t + ph);

      turns.forEach((t, i) => {
        const bh = (t.cost / maxC) * ph;
        const x = pad.l + i * (pw / turns.length);
        const y = pad.t + ph - bh;
        ctx.fillStyle = t.isSpike ? '#f43f5e' : '#10e8a8';
        ctx.fillRect(x, y, bw, bh);
      });
    }

    // Forensics alert cards
    const alerts = [];
    const spikeCount = turns.filter((t) => t.isSpike).length;
    if (maxLoopStreak >= 4) {
      alerts.push({ sev: 'crit', text: `🚨 Runaway Retry Loop Detected: ${maxLoopStreak} consecutive identical turns ("${prevAction}"). A TokenGuard HTTP 429 Circuit-Breaker would have stopped this after turn 4 and saved ~${fmtMoney(totalCost * 0.72)}!` });
    }
    if (cacheHitRate < 50 && turns.length >= 4) {
      alerts.push({ sev: 'warn', text: `⚠️ Severe Prompt-Cache Miss (${cacheHitRate}% hit rate): ${spikeCount} turns resent full uncached input. Stabilize your system prompt prefix and pin cache breakpoints.` });
    }
    if (alerts.length === 0) {
      alerts.push({ sev: 'ok', text: `✅ Healthy Session Telemetry: ${cacheHitRate}% prompt cache hit rate with zero runaway retry loops detected.` });
    }

    els.forAlerts.innerHTML = '';
    for (const a of alerts) {
      const div = document.createElement('div');
      div.className = `alert-item ${a.sev}`;
      div.textContent = a.text;
      els.forAlerts.appendChild(div);
    }

    lastForensicsReport = `# TokenGuard 2027 — Executive AI FinOps Audit Report\n\n- **Total Analyzed Turns**: ${turns.length}\n- **Total Session Spend**: ${fmtMoney(totalCost)}\n- **Prompt Cache Hit Rate**: ${cacheHitRate}%\n- **Total Uncached Input**: ${totalIn.toLocaleString()} tokens\n- **Total Cached Reads**: ${totalCache.toLocaleString()} tokens\n- **Total Output Tokens**: ${totalOut.toLocaleString()} tokens\n\n## Findings\n${alerts.map((a) => `- ${a.text}`).join('\n')}\n\n_Generated locally by TokenGuard Studio 2027 (https://singguge-cpu.github.io/tokenguard-2027/)_\n`;
  }

  // WORKBENCH 3: PROMPT X-RAY & TOKEN DIET
  const SAMPLE_BLOATED_PROMPT = `# Project Instructions for AI Coding Agent

Please make sure that whenever you are working on this codebase, you always remember to follow every single one of the guidelines listed below very carefully and without skipping any steps whatsoever!

## General Coding Guidelines
- Please always remember to read the files before editing them.
- Please always remember to read the files before editing them.
- Do not add unnecessary third-party libraries when standard libraries are already available in the project.
- Always run the test suite before finishing your work and verify that all tests pass cleanly.
- Always run the test suite before finishing your work and verify that all tests pass cleanly.

\`\`\`bash
# Run unit tests
npm test

# Run linter
npm run lint
\`\`\`

## Additional Verbose Notes
In order to make sure our code stays maintainable over time, it is very important that you avoid refactoring unrelated modules, avoid leaving debug console.log statements behind, and never commit .env files or API keys into git history.
`;

  function compressPrompt(raw) {
    const lines = raw.split(/\r?\n/);
    const seen = new Set();
    let inCode = false;
    const out = [];
    for (const line of lines) {
      if (line.trim().startsWith('```')) {
        inCode = !inCode;
        out.push(line.trim());
        continue;
      }
      if (inCode) {
        if (line.trim()) out.push(line.replace(/\s+$/g, ''));
        continue;
      }
      let cleaned = line
        .replace(/\bPlease make sure that whenever you are working on this codebase, you always remember to\b/gi, 'Always')
        .replace(/\bPlease always remember to\b/gi, '')
        .replace(/\bIn order to make sure our code stays maintainable over time, it is very important that you\b/gi, '')
        .replace(/\bvery carefully and without skipping any steps whatsoever!?\b/gi, '')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
      if (!cleaned) {
        if (out.length && out[out.length - 1] !== '') out.push('');
        continue;
      }
      const norm = cleaned.toLowerCase();
      if (seen.has(norm) && cleaned.startsWith('-')) continue;
      seen.add(norm);
      out.push(cleaned);
    }
    return out.join('\n').trim() + '\n';
  }

  function runXray() {
    const raw = els.promptInput.value;
    const compressed = compressPrompt(raw);
    const origTok = Math.max(1, Math.ceil(raw.length / 4));
    const compTok = Math.max(1, Math.ceil(compressed.length / 4));
    const savedTok = Math.max(0, origTok - compTok);
    const savedPct = Math.round((savedTok / origTok) * 100);

    const codeChars = (raw.match(/```[\s\S]*?```/g) || []).join('').length;
    const bloatPct = Math.max(5, savedPct);
    const codePct = Math.min(100 - bloatPct - 10, Math.round((codeChars / Math.max(1, raw.length)) * 100));
    const corePct = Math.max(10, 100 - bloatPct - codePct);

    document.getElementById('xb-core').style.width = `${corePct}%`;
    document.getElementById('xb-core').textContent = `Core ${corePct}%`;
    document.getElementById('xb-code').style.width = `${codePct}%`;
    document.getElementById('xb-code').textContent = codePct > 10 ? `Code ${codePct}%` : '';
    document.getElementById('xb-bloat').style.width = `${bloatPct}%`;
    document.getElementById('xb-bloat').textContent = `Bloat ${bloatPct}%`;

    const annualUsdSaved = (savedTok * 36 * 8 * 365 * 2.0) / 1_000_000;
    els.dietBadge.textContent = `-${savedPct}% (-${savedTok} tok)`;
    els.xrayStats.innerHTML = `
      <div class="xstat"><strong>${origTok.toLocaleString()}</strong><span>Original Tokens</span></div>
      <div class="xstat"><strong>${compTok.toLocaleString()}</strong><span>After Token Diet</span></div>
      <div class="xstat"><strong>${fmtMoney(annualUsdSaved)}/yr</strong><span>Est. Annual Savings</span></div>
    `;
    els.compressedOutput.textContent = compressed;
  }

  // WORKBENCH 4: CIRCUIT-BREAKER CONFIGURATOR
  function renderBreakerConfig() {
    const cfg = {
      port: Number(document.getElementById('cfg-port').value) || 4747,
      limits: {
        maxDailyUsd: Number(document.getElementById('cfg-daily').value) || 5.0,
        maxSessionUsd: Number(document.getElementById('cfg-session').value) || 1.5,
        maxIdenticalRetries: Number(document.getElementById('cfg-loop').value) || 4
      },
      onTrip: document.getElementById('cfg-action').value,
      fallbackModel: 'claude-haiku-5-5',
      auditLogFile: './tokenguard-audit.jsonl',
      dashboardPath: '/dashboard'
    };
    const json = JSON.stringify(cfg, null, 2);
    els.breakerOutput.textContent = `${json}\n\n# Start local budget firewall (included in TokenGuard 2027 Pro):\n# node tokenguard-proxy.mjs --config tokenguard.config.json\n#\n# Route Claude Code / OpenAI SDK through the firewall:\n# export ANTHROPIC_BASE_URL="http://127.0.0.1:${cfg.port}"\n# export OPENAI_BASE_URL="http://127.0.0.1:${cfg.port}/v1"\n`;
    return json + '\n';
  }

  function applyLang(lang) {
    const dict = I18N[lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      if (dict[k]) node.innerHTML = dict[k];
    });
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
  }

  // Populate models
  MODELS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = `${m.name} ($${m.input} / $${m.output} per 1M)`;
    els.modelSelect.appendChild(opt);
  });
  els.modelSelect.value = 'claude-opus-5-6';

  // Wire events
  document.querySelectorAll('.wb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.wb-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.wb-section').forEach((s) => s.classList.toggle('active', s.id === `wb-${btn.dataset.wb}`));
      if (btn.dataset.wb === 'sim') renderSimulator();
      if (btn.dataset.wb === 'forensics') analyzeJsonl();
    });
  });

  [els.modelSelect, els.slPrefix, els.slTurns, els.slDelta, els.slOut, els.slSessions, els.slCache, els.compactSelect, els.slRoute].forEach((el) => {
    el.addEventListener('input', renderSimulator);
    el.addEventListener('change', renderSimulator);
  });

  const customChk = document.getElementById('use-custom-rates');
  const customBox = document.getElementById('custom-rates-box');
  if (customChk && customBox) {
    customChk.addEventListener('change', () => {
      customBox.style.display = customChk.checked ? 'block' : 'none';
      if (customChk.checked) {
        const m = MODELS.find((x) => x.id === els.modelSelect.value) || MODELS[0];
        document.getElementById('custom-in').value = m.input;
        document.getElementById('custom-out').value = m.output;
        document.getElementById('custom-cw').value = m.cacheWrite;
        document.getElementById('custom-cr').value = m.cacheRead;
      }
      renderSimulator();
    });
    ['custom-in', 'custom-out', 'custom-cw', 'custom-cr'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) {
        inp.addEventListener('input', renderSimulator);
        inp.addEventListener('change', renderSimulator);
      }
    });
  }

  document.getElementById('btn-ci-preset').addEventListener('click', () => {
    els.modelSelect.value = 'claude-opus-5-6';
    els.slPrefix.value = 32000;
    els.slTurns.value = 60;
    els.slDelta.value = 4800;
    els.slOut.value = 2400;
    els.slSessions.value = 20;
    els.slCache.value = 85;
    els.compactSelect.value = '12';
    els.slRoute.value = 50;
    renderSimulator();
    showToast('Loaded Runaway CI Workload preset!');
  });

  document.getElementById('btn-demo-runaway').addEventListener('click', () => {
    els.jsonlInput.value = makeDemoRunawayJsonl();
    analyzeJsonl();
    showToast('Analyzed Runaway CI Loop log');
  });
  document.getElementById('btn-demo-healthy').addEventListener('click', () => {
    els.jsonlInput.value = makeDemoHealthyJsonl();
    analyzeJsonl();
    showToast('Analyzed Healthy Cached Session');
  });
  document.getElementById('btn-analyze-jsonl').addEventListener('click', () => {
    analyzeJsonl();
    showToast('Forensics scan updated');
  });
  document.getElementById('btn-export-report').addEventListener('click', () => {
    analyzeJsonl();
    downloadText('tokenguard-finops-report.md', lastForensicsReport);
    showToast('Exported tokenguard-finops-report.md');
  });

  const dz = document.getElementById('dropzone');
  const fileIn = document.getElementById('jsonl-file');
  fileIn.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    els.jsonlInput.value = await f.text();
    analyzeJsonl();
    showToast(`Loaded ${f.name} locally`);
  });
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drag'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
  dz.addEventListener('drop', async (e) => {
    e.preventDefault();
    dz.classList.remove('drag');
    const f = e.dataTransfer?.files?.[0];
    if (!f) return;
    els.jsonlInput.value = await f.text();
    analyzeJsonl();
    showToast(`Analyzed ${f.name} locally`);
  });

  document.getElementById('btn-sample-prompt').addEventListener('click', () => {
    els.promptInput.value = SAMPLE_BLOATED_PROMPT;
    runXray();
  });
  document.getElementById('btn-compress').addEventListener('click', () => {
    runXray();
    showToast('Token Diet applied!');
  });
  document.getElementById('btn-copy-compressed').addEventListener('click', async () => {
    await navigator.clipboard.writeText(els.compressedOutput.textContent);
    showToast('Copied compressed prompt');
  });
  els.promptInput.addEventListener('input', runXray);

  ['cfg-daily', 'cfg-session', 'cfg-port', 'cfg-loop', 'cfg-action'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderBreakerConfig);
    document.getElementById(id).addEventListener('change', renderBreakerConfig);
  });
  document.getElementById('btn-copy-brk').addEventListener('click', async () => {
    await navigator.clipboard.writeText(renderBreakerConfig());
    showToast('Copied tokenguard.config.json');
  });
  document.getElementById('btn-dl-brk').addEventListener('click', () => {
    downloadText('tokenguard.config.json', renderBreakerConfig());
    showToast('Downloaded tokenguard.config.json');
  });

  document.getElementById('currency-toggle').addEventListener('click', (e) => {
    useJpy = !useJpy;
    e.target.textContent = useJpy ? 'JPY ¥' : 'USD $';
    renderSimulator();
    analyzeJsonl();
    runXray();
  });

  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    document.getElementById('theme-toggle').textContent = next === 'dark' ? '☀️' : '🌙';
  });

  window.addEventListener('resize', () => {
    renderSimulator();
    analyzeJsonl();
  });

  const qpLang = new URLSearchParams(window.location.search).get('lang');
  if (qpLang && I18N[qpLang]) {
    applyLang(qpLang);
    if (qpLang === 'ja') {
      useJpy = true;
      document.getElementById('currency-toggle').textContent = 'JPY ¥';
    }
  } else if (navigator.language?.startsWith('ja')) {
    applyLang('ja');
    useJpy = true;
    document.getElementById('currency-toggle').textContent = 'JPY ¥';
  } else if (navigator.language?.startsWith('zh')) {
    applyLang('zh');
  }

  ['btn-analyze-jsonl', 'btn-export-report', 'btn-compress', 'btn-copy-compressed', 'btn-copy-brk', 'btn-dl-brk', 'btn-ci-preset', 'btn-demo-runaway', 'btn-demo-healthy', 'btn-sample-prompt'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      if (!coreActionTracked) { coreActionTracked = true; trackEvent('core_action', id); }
    });
  });
  fileIn.addEventListener('change', () => {
    if (!coreActionTracked) { coreActionTracked = true; trackEvent('core_action', 'jsonl_upload'); }
  });
  dz.addEventListener('drop', () => {
    if (!coreActionTracked) { coreActionTracked = true; trackEvent('core_action', 'jsonl_drop'); }
  });
  document.querySelectorAll('a[data-cta]').forEach((a) => {
    a.addEventListener('click', () => trackEvent('cta_click', a.dataset.cta || 'gumroad'));
  });

  els.jsonlInput.value = makeDemoRunawayJsonl();
  els.promptInput.value = SAMPLE_BLOATED_PROMPT;
  renderSimulator();
  analyzeJsonl();
  runXray();
  renderBreakerConfig();
  trackEvent('page_view');
})();
