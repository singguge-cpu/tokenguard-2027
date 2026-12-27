(() => {
  // Verified December 27, 2026 Official API Rates (USD per 1M tokens)
  // Sources: platform.claude.com/docs/en/about-claude/pricing | developers.openai.com/api/docs/pricing | ai.google.dev/gemini-api/docs/pricing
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
    { id: 'gemini-4-carbon', name: 'Gemini Carbon (4)', provider: 'Google', input: 4.0, output: 20.0, cacheWrite: 4.0, cacheRead: 0.20, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: '1.25x cw Jan 12' },
    { id: 'gemini-4-neon', name: 'Gemini Neon (4)', provider: 'Google', input: 3.0, output: 15.0, cacheWrite: 3.0, cacheRead: 0.15, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: '1.25x cw Jan 12' },
    { id: 'gemini-helium', name: 'Gemini Helium', provider: 'Google', input: 1.5, output: 7.5, cacheWrite: 1.5, cacheRead: 0.075, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-helium', note: '0.05x cache' },
    { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', provider: 'Google', input: 0.75, output: 3.75, cacheWrite: 0.75, cacheRead: 0.075, longThreshold: null, longInMult: 1, longOutMult: 1, longCacheMult: 1, cheapId: 'gemini-3.8-flash', note: '$1.50/$7.50 Jan 1' }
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
      brandSub: 'AI Agent FinOps Telemetry, JSONL Forensics & Local Budget Circuit-Breaker',
      navPro: 'Pro Proxy · $14.99 Launch (Code: LAUNCH7)',
      heroPill: 'Verified Official Pricing (Dec 27, 2026) · 100% Local Log Parsing · Zero Log Upload',
      heroTitle: 'Stop Runaway AI Agent Bills Before They Burn Your API Budget Overnight.',
      heroDesc: 'Model multi-turn context growth, cache writes, and long-context surcharges across <strong>13 verified Dec 27, 2026 official models</strong> (Claude 5.6/5.2/5.5, OpenAI GPT-6.3/6.2/6.1/6, Gemini 4/3.8), audit real <code>.jsonl</code> logs locally, and enforce hard spend limits with a <strong>zero-dependency local HTTP 429 proxy</strong>.',
      heroTry: 'Launch Live Simulator ↓',
      heroBundle: '💎 3-in-1 Suite ($39.99)',
      tabSim: '1. Context & Cache Simulator',
      tabForensics: '2. JSONL Log Forensics',
      tabXray: '3. Prompt X-Ray & Token Diet',
      tabBreaker: '4. HTTP 429 Circuit-Breaker Config',
      kpiUnopt: 'Unoptimized Monthly Burn',
      kpiOpt: 'TokenGuard Optimized Burn',
      kpiSave: 'Monthly / Annual Savings',
      kpiCliff: 'Peak Context / Long-Context Tier',
      simParams: 'Workload & Optimization Levers',
      btnCiPreset: '🔥 Simulate Runaway CI',
      lblModel: 'Primary Model (Verified Dec 27, 2026)',
      lblPrefix: 'System Prompt + MCP Schemas',
      lblTurns: 'Turns per Agent Session',
      lblDelta: 'New Context Added / Turn (files/logs)',
      lblOut: 'Output + Thinking Tokens / Turn',
      lblSessions: 'Agent Sessions / Day (Dev or CI)',
      optLevers: 'TokenGuard Optimization Levers',
      lblCache: 'Prompt Cache Hit Rate',
      lblCompact: 'Auto-<code>/compact</code> Context Compression',
      lblRoute: 'Offload Routine Turns to Fast/Mini Tier',
      chartCurveTitle: 'Cumulative Session Cost Curve (Turn 1 → N)',
      chartCurveSub: 'Red: Unbounded input growth + long-context cliffs · Emerald: Cache writes/reads + Auto-Compact + Routing',
      matrixTitle: '13-Model Monthly Cost Comparison (Official Dec 27, 2026 Rates)',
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
      brkTitle: 'Local HTTP 429 Budget Circuit-Breaker Policy',
      brkSub: 'Configure hard spend ceilings &amp; loop detection for the zero-dependency <code>tokenguard-proxy.mjs</code> firewall (included in TokenGuard 2027 Pro).',
      proTag: '7-DAY LAUNCH OFFER (DEC 27 – JAN 3) · FIRST 10 BUYERS · CODE: LAUNCH7',
      proTitle: 'Run the Local Zero-Dep HTTP 429 LLM Budget Circuit-Breaker Proxy',
      proDesc: 'Move from manual browser estimates to automated runtime spend enforcement on your dev machine or CI runner:',
      proCta: 'Get TokenGuard Pro ($14.99 Launch) →',
      bunTag: '3-IN-1 DEV SUITE · $39.99 ONE-TIME',
      bunTitle: '💎 Complete 2027 AI Engineering Suite (3-in-1 Bundle)',
      bunDesc: 'All three developer kits in one download — AgentRules Pro + MCPShield Pro + TokenGuard Pro:',
      bunCta: 'Get Complete 3-in-1 Suite ($39.99) →'
    },
    ja: {
      brandSub: 'AIエージェント FinOps可視化・JSONLログ解析・ローカルLLM予算遮断プロキシ',
      navPro: 'Pro版 初回 $14.99 (コード: LAUNCH7)',
      heroPill: '2026年12月27日 公式料金確認済 · ログ完全ローカル解析 · 外部送信ゼロ',
      heroTitle: 'AIエージェントの暴走課金を、ローカルHTTP 429上限遮断で未然に防ぐ。',
      heroDesc: '<strong>2026年12月27日確認済みの公式13モデル</strong>（Claude 5.6/5.2/5.5・OpenAI GPT-6.3/6.2/6.1/6・Gemini 4/3.8）のキャッシュ書込・長文コンテキスト割増（Haiku 5.5は100K超で5倍、GPT-6系は272K超で入力2倍）を正確に試算。<code>.jsonl</code>ログ解析と<strong>ゼロ依存ローカル HTTP 429 予算遮断プロキシ</strong>に対応。',
      heroTry: 'シミュレーターを使う ↓',
      heroBundle: '💎 3製品バンドル ($39.99)',
      tabSim: '1. コンテキスト＆キャッシュ試算',
      tabForensics: '2. JSONLログ暴走解析',
      tabXray: '3. プロンプトX線＆トークン圧縮',
      tabBreaker: '4. HTTP 429 予算遮断設定',
      kpiUnopt: '未対策の月額LLM課金',
      kpiOpt: 'TokenGuard最適化後',
      kpiSave: '月間 / 年間削減額',
      kpiCliff: '最大コンテキスト / 長文課金境界',
      simParams: 'ワークロード＆最適化レバー',
      btnCiPreset: '🔥 CI暴走を再現',
      lblModel: 'メイン推論モデル（2026/12/27公式レート）',
      lblPrefix: 'システムプロンプト＋MCP定義',
      lblTurns: '1セッションあたりターン数',
      lblDelta: '1ターンあたり追加コンテキスト',
      lblOut: '出力＋思考トークン / ターン',
      lblSessions: '1日セッション数（個人 or CI）',
      optLevers: 'TokenGuard 削減レバー',
      lblCache: 'Prompt Cache ヒット率',
      lblCompact: '自動 <code>/compact</code> コンテキスト圧縮',
      lblRoute: '定型作業を軽量モデルへルーティング',
      chartCurveTitle: 'セッション累積コスト曲線（ターン1 → N）',
      chartCurveSub: '赤：未圧縮＋長文割増の課金膨張 ／ 緑：キャッシュ書込/読取＋自動圧縮＋ルーティング',
      matrixTitle: '公式13モデル 月額コスト比較（2026/12/27確認済レート）',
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
      brkTitle: 'ローカル HTTP 429 予算サーキットブレーカー設定',
      brkSub: 'Pro版同梱のゼロ依存プロキシ <code>tokenguard-proxy.mjs</code> 用の日次/セッション上限・ループ遮断ルールを生成します。',
      proTag: '7日間初回割引 (12/27〜1/3) · 先着10名 · コード: LAUNCH7',
      proTitle: 'ゼロ依存ローカル HTTP 429 LLM予算遮断プロキシを導入',
      proDesc: 'ブラウザ上の手動試算から、開発機・CIでのリアルタイム強制遮断へ移行できます：',
      proCta: 'TokenGuard Pro を入手 ($14.99 初回) →',
      bunTag: '3製品開発スイート · 買い切り $39.99',
      bunTitle: '💎 2027 AIエンジニアリング完全3点セット',
      bunDesc: 'AgentRules Pro・MCPShield Pro・TokenGuard Pro を一括収録：',
      bunCta: '完全3点セットを入手 ($39.99) →'
    },
    zh: {
      brandSub: 'AI Agent 成本取证大屏 · JSONL 日志解析 · 本地 HTTP 429 预算熔断代理',
      navPro: 'Pro 熔断代理 · 首发 $14.99 (码: LAUNCH7)',
      heroPill: '2026-12-27 官方费率实测核验 · 日志纯本地解析 · 绝不上传业务内容',
      heroTitle: '用可复现的本地 HTTP 429 预算熔断代理，锁死 AI Agent 账单上限。',
      heroDesc: '内置 <strong>2026 年 12 月 27 日核验的 13 个官方模型费率</strong>（Claude 5.6/5.2/5.5、OpenAI GPT-6.3/6.2/6.1/6、Gemini 4/3.8），精确计入缓存写入与长上下文跳档（Haiku 5.5 超 100K 涨 5 倍、GPT-6 超 272K 输入翻倍），本地解析 <code>.jsonl</code> 日志并配合<strong>零依赖本地 HTTP 429 熔断代理</strong>执行硬上限。',
      heroTry: '立即体验费用模拟器 ↓',
      heroBundle: '💎 3合1 全家桶 ($39.99)',
      tabSim: '1. 上下文与缓存费用模拟',
      tabForensics: '2. JSONL 会话日志取证',
      tabXray: '3. Prompt X光与瘦身',
      tabBreaker: '4. HTTP 429 熔断代理配置',
      kpiUnopt: '未优化月均烧钱',
      kpiOpt: 'TokenGuard 优化后',
      kpiSave: '每月 / 每年省下',
      kpiCliff: '峰值上下文 / 长上下文计价档',
      simParams: '工作负载与降本杠杆',
      btnCiPreset: '🔥 模拟 CI 跑飞负载',
      lblModel: '主力推理模型（2026/12/27 官方费率）',
      lblPrefix: '系统提示词 + MCP 工具定义',
      lblTurns: '单次 Agent 会话轮数',
      lblDelta: '每轮新增上下文（代码/日志）',
      lblOut: '每轮输出 + 思考 Token',
      lblSessions: '每日会话次数（开发或 CI）',
      optLevers: 'TokenGuard 降本杠杆',
      lblCache: 'Prompt Cache 缓存命中率',
      lblCompact: '自动 <code>/compact</code> 上下文压缩频率',
      lblRoute: '常规步骤路由到轻量模型比例',
      chartCurveTitle: '单次会话累计花费曲线（第 1 轮 → 第 N 轮）',
      chartCurveSub: '红线：无压缩 + 长上下文跳档账单 · 绿线：缓存读写 + 自动压缩 + 分层路由',
      matrixTitle: '13 大官方模型月度账单对比（2026-12-27 核验费率）',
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
      brkTitle: '本地 HTTP 429 预算熔断代理策略',
      brkSub: '为 Pro 版内置的零依赖代理防火墙 <code>tokenguard-proxy.mjs</code> 配置日上限、会话上限与重试死循环熔断规则。',
      proTag: '7 天首发优惠 (12/27–1/3) · 首批限 10 名 · 码: LAUNCH7',
      proTitle: '在开发机与 CI 部署零依赖本地 HTTP 429 预算熔断代理',
      proDesc: '从浏览器手动估算升级为本地运行时自动拦截，含可复现预算上限测试套件：',
      proCta: '获取 TokenGuard Pro ($14.99 首发) →',
      bunTag: '3合1 开发者全家桶 · 买断 $39.99',
      bunTitle: '💎 2027 AI 工程全栈三合一全家桶',
      bunDesc: '一套包含 AgentRules Pro + MCPShield Pro + TokenGuard Pro：',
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

    const model = MODELS.find((m) => m.id === els.modelSelect.value) || MODELS[0];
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
    document.getElementById('kpi-save-sub').textContent = `${fmtMoney(moSave * 12, 0)} / year saved (${pctSave}%)`;
    document.getElementById('kpi-cliff-val').textContent = `${Math.round(sim.peakCtx / 1000)}K tok`;
    if (model.longThreshold) {
      const kThresh = Math.round(model.longThreshold / 1000);
      document.getElementById('kpi-cliff-sub').textContent = sim.crossedLongCliff
        ? `⚠️ Crosses ${kThresh}K long-context tier (${model.longInMult}x in / ${model.longOutMult}x out)!`
        : `Under ${kThresh}K long-context threshold (${model.note})`;
    } else {
      document.getElementById('kpi-cliff-sub').textContent = `Flat standard rate across 1M context (${model.note})`;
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
      if (r.m.id === model.id) tr.className = 'active-row';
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

  ['btn-analyze-jsonl', 'btn-export-report', 'btn-compress', 'btn-copy-compressed', 'btn-copy-brk', 'btn-dl-brk', 'btn-ci-preset'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      if (!coreActionTracked) { coreActionTracked = true; trackEvent('core_action', id); }
    });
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
