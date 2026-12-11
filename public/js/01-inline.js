
// ════════════════════════════════════════
//  ASSET ALLOCATION PLANNER
// ════════════════════════════════════════
var _allocState = { goal: null, risk: null, age: null, horizon: null };

function allocPick(key, val, label, el) {
  _allocState[key] = val;
  // Deselect siblings only within the same chip group
  el.closest('.alloc-chips').querySelectorAll('.alloc-chip').forEach(function(c){ c.classList.remove('selected'); });
  el.classList.add('selected');
  // Show generate button if all 4 answered
  var allDone = _allocState.goal && _allocState.risk && _allocState.age && _allocState.horizon;
  document.getElementById('alloc-gen-btn').style.display = allDone ? 'block' : 'none';
}

function allocReset() {
  _allocState = { goal: null, risk: null, age: null, horizon: null };
  // Only clear chips inside the alloc panel — not other calculators
  document.querySelectorAll('#panel-alloc .alloc-chip').forEach(function(c){ c.classList.remove('selected'); });
  document.getElementById('alloc-gen-btn').style.display = 'none';
  document.getElementById('alloc-result').classList.remove('show');
  // Scroll alloc panel back to top
  var card = document.querySelector('#panel-alloc .calc-card');
  if (card) card.scrollTop = 0;
}

// ── Allocation database ──
// Each profile: { name, tag, tagColor, segments:[{label,pct,color,funds:[{name,cat,catColor,risk,horizon,why}]}], why }

function allocGetProfile(goal, risk, age, horizon) {
  if (risk === 'veryhigh' || risk === 'concentrated') return resHrPlannerProfile(risk);

  // Helper to merge short-horizon safety overrides
  var isShort   = horizon === 'short';
  var isMedium  = horizon === 'medium';
  var isOld     = age === 'senior' || age === 'near';
  var isCons    = risk === 'conservative';
  var isAgg     = risk === 'aggressive' && !isOld && !isShort;

  // ── PROFILES ──
  var profiles = {

    // WEALTH CREATION
    'wealth-conservative': {
      name: 'Balanced Growth Portfolio',
      tag: 'Low–Medium Risk', tagColor: '#854D0E', tagBg: '#FEF9C3',
      segments: [
        { label: 'Large Cap Equity', pct: 30, color: '#3B82F6',
          funds: [{ name: 'Mirae Asset Large Cap Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'HDFC Top 100 Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Hybrid / BAF', pct: 30, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' },
                  { name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Short Duration Debt', pct: 25, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Gold / International', pct: 15, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'A conservative wealth creation profile balances growth with capital protection. Large cap and hybrid funds provide steady compounding, while short-duration debt adds stability. Gold hedges against inflation and market volatility.'
    },

    'wealth-moderate': {
      name: 'Diversified Equity Portfolio',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'Large Cap Equity', pct: 35, color: '#3B82F6',
          funds: [{ name: 'Mirae Asset Large Cap Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'Axis Bluechip Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Flexi / Multi Cap', pct: 25, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'Kotak Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap Equity', pct: 20, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' },
                  { name: 'Kotak Emerging Equity Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Hybrid / BAF', pct: 12, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Gold', pct: 8, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'Moderate risk investors get the best of both worlds — large cap stability anchors the portfolio, while mid cap and flexi cap funds provide superior long-term growth. A small gold allocation acts as a portfolio stabiliser during equity drawdowns.'
    },

    'wealth-aggressive': {
      name: 'High Growth Equity Portfolio',
      tag: 'High Risk', tagColor: '#991B1B', tagBg: '#FEE2E2',
      segments: [
        { label: 'Large & Mid Cap', pct: 25, color: '#3B82F6',
          funds: [{ name: 'Mirae Asset Large & Midcap Fund', cat: 'Lg & Mid', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Mid Cap', pct: 25, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' },
                  { name: 'Nippon India Growth Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Small Cap', pct: 20, color: '#EF4444',
          funds: [{ name: 'SBI Small Cap Fund', cat: 'Small Cap', risk: 'V. High', horizon: '10+ yrs' },
                  { name: 'Axis Small Cap Fund', cat: 'Small Cap', risk: 'V. High', horizon: '10+ yrs' }] },
        { label: 'Flexi Cap', pct: 20, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Sector / Thematic', pct: 10, color: '#F97316',
          funds: [{ name: 'ICICI Pru Technology Fund', cat: 'Thematic', risk: 'V. High', horizon: '7+ yrs' }] },
      ],
      why: 'Aggressive investors with long horizons can harness compounding across market segments. Mid and small cap funds deliver superior long-term alpha, while flexi cap provides the fund manager flexibility to navigate cycles. Thematic adds targeted sector exposure.'
    },

    // RETIREMENT
    'retire-conservative': {
      name: 'Capital Preservation Portfolio',
      tag: 'Low Risk', tagColor: '#166534', tagBg: '#DCFCE7',
      segments: [
        { label: 'Hybrid / BAF', pct: 35, color: '#8B5CF6',
          funds: [{ name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' },
                  { name: 'ICICI Pru Equity & Debt Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Short Duration Debt', pct: 35, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' },
                  { name: 'Axis Banking & PSU Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Large Cap Equity', pct: 20, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'Retirement planning prioritises capital safety while generating inflation-beating returns. Hybrid and debt funds form the stable core, large cap equity provides growth, and gold hedges purchasing power erosion over the long term.'
    },

    'retire-moderate': {
      name: 'Steady Retirement Builder',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'Large Cap Equity', pct: 30, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'HDFC Top 100 Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Hybrid / BAF', pct: 30, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Mid Cap', pct: 15, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Debt', pct: 15, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'A balanced retirement portfolio grows your corpus during accumulation while limiting downside risk. As you near retirement, shift hybrid and debt allocations higher. This mix targets 10–12% CAGR with manageable volatility.'
    },

    'retire-aggressive': {
      name: 'Aggressive Retirement Portfolio',
      tag: 'High Risk', tagColor: '#991B1B', tagBg: '#FEE2E2',
      segments: [
        { label: 'Large Cap / Index', pct: 30, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'UTI Nifty Next 50 Index Fund', cat: 'Index', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Flexi / Multi Cap', pct: 25, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap', pct: 25, color: '#EC4899',
          funds: [{ name: 'Nippon India Growth Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' },
                  { name: 'Kotak Emerging Equity Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Small Cap', pct: 15, color: '#EF4444',
          funds: [{ name: 'SBI Small Cap Fund', cat: 'Small Cap', risk: 'V. High', horizon: '10+ yrs' }] },
        { label: 'Gold', pct: 5, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'Aggressive retirement investors with long horizons can afford higher equity exposure. Index funds provide low-cost market returns, flexi and mid cap add alpha, while small cap delivers multi-year compounding. Gradually de-risk 5–7 years before retirement.'
    },

    // CHILD EDUCATION
    'child-conservative': {
      name: 'Safe Education Corpus',
      tag: 'Low–Medium Risk', tagColor: '#854D0E', tagBg: '#FEF9C3',
      segments: [
        { label: 'Hybrid / BAF', pct: 40, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' },
                  { name: 'SBI Equity Hybrid Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Large Cap Equity', pct: 30, color: '#3B82F6',
          funds: [{ name: 'Mirae Asset Large Cap Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Debt', pct: 20, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'A child\'s education corpus needs capital safety as the goal approaches. Hybrid and debt funds protect accumulated gains, while large cap equity drives early-stage growth. Shift towards debt as the education start date nears (2–3 years before).'
    },

    'child-moderate': {
      name: 'Education Growth Portfolio',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'Large Cap / Index', pct: 35, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'Mirae Asset Large Cap Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Flexi Cap', pct: 25, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap', pct: 20, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Hybrid', pct: 15, color: '#8B5CF6',
          funds: [{ name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Gold', pct: 5, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'Education inflation in India runs at 10–12% annually, requiring a portfolio that genuinely beats it. Large cap + mid cap equity delivers long-run growth, flexi cap adapts to market conditions, and hybrid cushions short-term shocks before the goal approaches.'
    },

    'child-aggressive': {
      name: 'High-Alpha Education Fund',
      tag: 'High Risk', tagColor: '#991B1B', tagBg: '#FEE2E2',
      segments: [
        { label: 'Large & Mid Cap', pct: 30, color: '#3B82F6',
          funds: [{ name: 'Mirae Asset Large & Midcap Fund', cat: 'Lg & Mid', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Mid Cap', pct: 25, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Small Cap', pct: 20, color: '#EF4444',
          funds: [{ name: 'SBI Small Cap Fund', cat: 'Small Cap', risk: 'V. High', horizon: '10+ yrs' }] },
        { label: 'Flexi Cap', pct: 20, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Gold', pct: 5, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'With 10+ years to goal, aggressive allocation maximises corpus size. Mid and small cap funds historically deliver 3–5% alpha over large cap over long periods. Shift this portfolio to hybrid/debt 3 years before the education start date.'
    },

    // HOUSE
    'house-conservative': {
      name: 'Conservative Home Corpus',
      tag: 'Low Risk', tagColor: '#166534', tagBg: '#DCFCE7',
      segments: [
        { label: 'Hybrid / BAF', pct: 40, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Short Duration Debt', pct: 40, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' },
                  { name: 'Axis Banking & PSU Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Large Cap', pct: 20, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' }] },
      ],
      why: 'A home purchase corpus requires capital safety since it\'s a time-bound, non-negotiable goal. Debt and hybrid funds protect your principal, while a small equity allocation beats inflation over medium term. Avoid mid/small cap for this goal.'
    },

    'house-moderate': {
      name: 'Balanced Home Fund',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'Large Cap / Index', pct: 40, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'HDFC Top 100 Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Hybrid / BAF', pct: 30, color: '#8B5CF6',
          funds: [{ name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Short Debt', pct: 20, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'For a 5–7 year home goal, a moderate equity/debt blend works well. Large cap and hybrid funds grow your down payment corpus, while debt provides a safety net. Start shifting to debt 2 years before you plan to buy.'
    },

    'house-aggressive': {
      name: 'Equity-Led Home Fund',
      tag: 'Moderate–High Risk', tagColor: '#7C3AED', tagBg: '#EDE9FE',
      segments: [
        { label: 'Large Cap / Index', pct: 35, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Flexi Cap', pct: 30, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap', pct: 20, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Debt', pct: 15, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
      ],
      why: 'For a 7–10 year home goal, an equity-dominant portfolio can significantly grow your down payment corpus. However, we recommend starting a systematic transfer to debt funds 2–3 years before purchase to protect gains from market volatility.'
    },

    // PASSIVE INCOME
    'income-conservative': {
      name: 'Income-First Portfolio',
      tag: 'Low Risk', tagColor: '#166534', tagBg: '#DCFCE7',
      segments: [
        { label: 'Hybrid / BAF', pct: 40, color: '#8B5CF6',
          funds: [{ name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' },
                  { name: 'ICICI Pru Equity & Debt Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Short Debt', pct: 35, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' },
                  { name: 'SBI Savings Fund', cat: 'Debt', risk: 'Low', horizon: '1+ yrs' }] },
        { label: 'Large Cap', pct: 15, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'For generating passive income, Systematic Withdrawal Plans (SWP) from balanced and debt hybrid funds are ideal. They provide monthly income with tax efficiency while preserving capital over time. Use the SWP calculator to plan your withdrawals.'
    },

    'income-moderate': {
      name: 'SWP Growth Portfolio',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'Large Cap / Index', pct: 35, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'Mirae Asset Large Cap Fund', cat: 'Large Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Hybrid', pct: 30, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
        { label: 'Debt', pct: 25, color: '#10B981',
          funds: [{ name: 'HDFC Short Term Debt Fund', cat: 'Debt', risk: 'Low', horizon: '2+ yrs' }] },
        { label: 'Gold', pct: 10, color: '#F59E0B',
          funds: [{ name: 'Nippon India Gold ETF FoF', cat: 'Gold', risk: 'Low–Mod', horizon: '3+ yrs' }] },
      ],
      why: 'Build a corpus first using equity and hybrid funds, then use SWP for monthly income. Equity grows the corpus, debt cushions drawdowns, and gold provides diversification. The 6% withdrawal rule (SIP→Income calculator) ensures your corpus is never depleted.'
    },

    'income-aggressive': {
      name: 'Equity SWP Portfolio',
      tag: 'Moderate–High Risk', tagColor: '#7C3AED', tagBg: '#EDE9FE',
      segments: [
        { label: 'Large Cap / Index', pct: 40, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' },
                  { name: 'UTI Nifty Next 50 Index Fund', cat: 'Index', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Flexi Cap', pct: 25, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap', pct: 20, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Hybrid', pct: 15, color: '#8B5CF6',
          funds: [{ name: 'HDFC Balanced Advantage Fund', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
      ],
      why: 'An aggressive SWP corpus built over 10–15 years can generate substantial passive income. Higher equity allocation maximises corpus size, which means more income later. Gradually de-risk 3–5 years before you start withdrawals.'
    },

    // TAX SAVING
    'tax-conservative': {
      name: 'Conservative ELSS Portfolio',
      tag: 'Moderate Risk', tagColor: '#854D0E', tagBg: '#FEF9C3',
      segments: [
        { label: 'ELSS (Large Cap Bias)', pct: 60, color: '#F59E0B',
          funds: [{ name: 'Axis Long Term Equity Fund (ELSS)', cat: 'ELSS', risk: 'Moderate', horizon: '3+ yrs (lock-in)' },
                  { name: 'Mirae Asset Tax Saver Fund', cat: 'ELSS', risk: 'Moderate', horizon: '3+ yrs (lock-in)' }] },
        { label: 'Large Cap Equity', pct: 25, color: '#3B82F6',
          funds: [{ name: 'UTI Nifty 50 Index Fund', cat: 'Index', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Hybrid', pct: 15, color: '#8B5CF6',
          funds: [{ name: 'ICICI Pru Balanced Advantage', cat: 'Hybrid', risk: 'Moderate', horizon: '3+ yrs' }] },
      ],
      why: 'ELSS funds save up to ₹46,800 in tax (under 80C, 30% slab) with only a 3-year lock-in — the shortest of all 80C options. Choose large-cap biased ELSS for lower volatility. Continue SIP beyond the lock-in for long-term wealth creation.'
    },

    'tax-moderate': {
      name: 'ELSS Wealth Builder',
      tag: 'Moderate Risk', tagColor: '#1D4ED8', tagBg: '#DBEAFE',
      segments: [
        { label: 'ELSS (Diversified)', pct: 60, color: '#F59E0B',
          funds: [{ name: 'Mirae Asset Tax Saver Fund', cat: 'ELSS', risk: 'Moderate', horizon: '3+ yrs (lock-in)' },
                  { name: 'Canara Robeco Equity Tax Saver', cat: 'ELSS', risk: 'Moderate', horizon: '3+ yrs (lock-in)' }] },
        { label: 'Flexi Cap', pct: 25, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
        { label: 'Mid Cap', pct: 15, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
      ],
      why: 'ELSS gives you tax savings + equity growth in one instrument. Invest ₹1.5L/year in ELSS (₹12,500/mo SIP) to maximise 80C benefit. The diversified ELSS + flexi + mid cap combination targets 13–15% CAGR over 5+ years.'
    },

    'tax-aggressive': {
      name: 'ELSS High Growth Portfolio',
      tag: 'High Risk', tagColor: '#991B1B', tagBg: '#FEE2E2',
      segments: [
        { label: 'ELSS (Multi Cap)', pct: 50, color: '#F59E0B',
          funds: [{ name: 'Quant Tax Plan (ELSS)', cat: 'ELSS', risk: 'High', horizon: '3+ yrs (lock-in)' },
                  { name: 'Mirae Asset Tax Saver Fund', cat: 'ELSS', risk: 'Moderate', horizon: '3+ yrs (lock-in)' }] },
        { label: 'Mid Cap', pct: 25, color: '#EC4899',
          funds: [{ name: 'Axis Midcap Fund', cat: 'Mid Cap', risk: 'High', horizon: '7+ yrs' }] },
        { label: 'Small Cap', pct: 15, color: '#EF4444',
          funds: [{ name: 'SBI Small Cap Fund', cat: 'Small Cap', risk: 'V. High', horizon: '10+ yrs' }] },
        { label: 'Flexi Cap', pct: 10, color: '#6366F1',
          funds: [{ name: 'Parag Parikh Flexi Cap Fund', cat: 'Flexi Cap', risk: 'Moderate', horizon: '5+ yrs' }] },
      ],
      why: 'Aggressive ELSS investors can pick multi-cap biased ELSS funds for maximum 80C + return combination. After the 3-year lock-in, these funds often outperform due to multi-market exposure. Complement with mid/small cap for a high-conviction growth portfolio.'
    },
  };

  // Age / horizon override for conservative fallback
  var key = goal + '-' + risk;
  // Force conservative for seniors or short horizon
  if ((isOld || isShort) && risk === 'aggressive') key = goal + '-moderate';
  if (age === 'near' && risk !== 'conservative') key = goal + '-conservative';

  return profiles[key] || profiles[goal + '-moderate'] || profiles['wealth-moderate'];
}

function allocGenerate() {
  var s = _allocState;
  if (!s.goal || !s.risk || !s.age || !s.horizon) return;

  var profile = allocGetProfile(s.goal, s.risk, s.age, s.horizon);

  // Profile bar
  document.getElementById('alloc-profile-name').textContent = profile.name;
  var tag = document.getElementById('alloc-profile-tag');
  tag.textContent = profile.tag;
  tag.style.color = profile.tagColor;
  tag.style.background = profile.tagBg;

  // Donut chart
  var svg = document.getElementById('alloc-donut');
  var cx = 80, cy = 80, r = 60, ir = 36;
  var total = profile.segments.reduce(function(s,x){return s+x.pct;}, 0);
  var startAngle = -Math.PI / 2;
  var paths = '';
  profile.segments.forEach(function(seg) {
    var angle = (seg.pct / total) * 2 * Math.PI;
    var endAngle = startAngle + angle;
    var x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
    var x2 = cx + r * Math.cos(endAngle),   y2 = cy + r * Math.sin(endAngle);
    var ix1 = cx + ir * Math.cos(startAngle), iy1 = cy + ir * Math.sin(startAngle);
    var ix2 = cx + ir * Math.cos(endAngle),   iy2 = cy + ir * Math.sin(endAngle);
    var lg = angle > Math.PI ? 1 : 0;
    paths += '<path d="M '+ix1+' '+iy1+' L '+x1+' '+y1+' A '+r+' '+r+' 0 '+lg+' 1 '+x2+' '+y2+' L '+ix2+' '+iy2+' A '+ir+' '+ir+' 0 '+lg+' 0 '+ix1+' '+iy1+' Z" fill="'+seg.color+'" opacity="0.92"/>';
    startAngle = endAngle;
  });
  // Centre label
  paths += '<text x="80" y="76" text-anchor="middle" font-size="11" fill="#666" font-family="DM Sans,sans-serif">Allocation</text>';
  paths += '<text x="80" y="91" text-anchor="middle" font-size="12" fill="#1a1a1a" font-weight="600" font-family="DM Serif Display,serif">' + profile.segments.length + ' Segments</text>';
  svg.innerHTML = paths;

  // Legend
  var leg = document.getElementById('alloc-legend');
  leg.innerHTML = profile.segments.map(function(seg){
    return '<div class="alloc-legend-item">'
      + '<div class="alloc-legend-dot" style="background:'+seg.color+'"></div>'
      + '<span class="alloc-legend-label">'+seg.label+'</span>'
      + '<span class="alloc-legend-pct">'+seg.pct+'%</span>'
      + '</div>';
  }).join('');

  // Fund cards
  var grid = document.getElementById('alloc-funds-grid');
  var cards = '';
  profile.segments.forEach(function(seg) {
    seg.funds.forEach(function(fund) {
      var catStyle = 'background:'+seg.color+'22;color:'+seg.color+';';
      cards += '<div class="alloc-fund-card">'
        + '<div class="alloc-fund-pct">'+seg.pct+'%</div>'
        + '<span class="alloc-fund-cat" style="'+catStyle+'">'+fund.cat+'</span>'
        + '<div class="alloc-fund-name">'+fund.name+'</div>'
        + '<div class="alloc-fund-meta">'
        + '<span class="alloc-fund-pill">⚠ '+fund.risk+'</span>'
        + '<span class="alloc-fund-pill">⏱ '+fund.horizon+'</span>'
        + '</div>'
        + '<div class="alloc-bar-fill" style="width:'+seg.pct+'%;max-width:100%;background:'+seg.color+';opacity:.5;"></div>'
        + '</div>';
    });
  });
  grid.innerHTML = cards;

  // Why text
  document.getElementById('alloc-why-text').textContent = profile.why;

  // High-risk guardrails
  var rbox = document.getElementById('alloc-risk-box');
  if (profile.rules) {
    document.getElementById('alloc-risk-list').innerHTML = profile.rules.map(function(r){ return '<li>'+r+'</li>'; }).join('');
    var warn = document.getElementById('alloc-risk-warn'), issues = [];
    if (s.age === 'near' || s.age === 'senior') issues.push('your age group (' + (s.age === 'near' ? '55+' : '45–55') + ')');
    if (s.horizon === 'short' || s.horizon === 'medium') issues.push('your ' + (s.horizon === 'short' ? '1–3' : '3–7') + ' year horizon');
    if (s.goal !== 'wealth') issues.push('a fixed-date goal like ' + ({retire:'retirement',child:'child education',house:'buying a house',income:'passive income',tax:'tax saving'}[s.goal] || 'this one'));
    warn.style.display = issues.length ? 'block' : 'none';
    if (issues.length) warn.textContent = 'This profile is a poor fit for ' + issues.join(', ') + '. Consider the Aggressive or Moderate profile for the main goal, and use this only as a small satellite allocation.';
    rbox.style.display = 'block';
  } else { rbox.style.display = 'none'; }

  // WhatsApp link
  var goalLabels = {wealth:'Wealth Creation',retire:'Retirement',child:'Child Education',house:'Home Purchase',income:'Passive Income',tax:'Tax Saving (ELSS)'};
  var msg = encodeURIComponent('Hi Nikhil! I used the Asset Allocation Planner and got the "'+profile.name+'" for '+goalLabels[s.goal]+' ('+s.risk+' risk). Can you help me start investing?');
  document.getElementById('alloc-wa-btn').href = 'https://wa.me/919731094521?text=' + msg;

  // Show result
  document.getElementById('alloc-result').classList.add('show');
  // Smooth scroll to result
  setTimeout(function(){
    document.getElementById('alloc-result').scrollIntoView({behavior:'smooth', block:'nearest'});
  }, 100);
}
