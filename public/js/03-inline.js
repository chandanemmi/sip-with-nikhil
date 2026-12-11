
// ════════════════════════════════════════
//  GOAL PLANNER
// ════════════════════════════════════════
var _goals = [];
var _goalIdCounter = 0;
var _goalFilter = 'all';

var GOAL_TYPES = {
  education:  { label: 'Education',  icon: '🎓', color: '#3B82F6', bg: '#EFF6FF', inflationDefault: 10 },
  retirement: { label: 'Retirement', icon: '🏖️', color: '#8B5CF6', bg: '#F5F3FF', inflationDefault: 6  },
  home:       { label: 'Home',       icon: '🏠', color: '#1D9E75', bg: '#E8F7F2', inflationDefault: 8  },
  vehicle:    { label: 'Vehicle',    icon: '🚗', color: '#F59E0B', bg: '#FFFBEB', inflationDefault: 5  },
  travel:     { label: 'Travel',     icon: '✈️', color: '#06B6D4', bg: '#ECFEFF', inflationDefault: 7  },
  marriage:   { label: 'Marriage',   icon: '💍', color: '#EC4899', bg: '#FDF2F8', inflationDefault: 10 },
  emergency:  { label: 'Emergency',  icon: '🛡️', color: '#10B981', bg: '#F0FDF4', inflationDefault: 6  },
  business:   { label: 'Business',   icon: '💼', color: '#6366F1', bg: '#EEF2FF', inflationDefault: 7  },
  custom:     { label: 'Custom',     icon: '✏️', color: '#6B7280', bg: '#F9FAFB', inflationDefault: 6  },
};

function addGoal(type) {
  type = type || 'education';
  _goalIdCounter++;
  var id = 'goal-' + _goalIdCounter;
  var gt = GOAL_TYPES[type];
  _goals.push({
    id: id, type: type,
    name: gt.label + ' Goal ' + _goalIdCounter,
    targetAmt: 500000,
    savedAmt: 0,
    years: 5,
    returnRate: 12,
    inflationRate: gt.inflationDefault,
    useInflation: true,
    stepUp: 10,
  });
  renderGoals();
  // Scroll to new card
  setTimeout(function() {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 100);
}

function removeGoal(id) {
  _goals = _goals.filter(function(g) { return g.id !== id; });
  renderGoals();
}

function updateGoalField(id, field, value) {
  var g = _goals.find(function(x) { return x.id === id; });
  if (!g) return;
  if (['targetAmt','savedAmt','years','returnRate','inflationRate','stepUp'].indexOf(field) > -1) {
    g[field] = parseFloat(value) || 0;
  } else {
    g[field] = value;
    if (field === 'name') g.nameEdited = true;
  }
  recalcGoal(id);
}

function goalSIPCalc(target, years, rate) {
  var mr = rate / 100 / 12, n = years * 12;
  if (n <= 0 || mr <= 0) return target / (n || 1);
  return target * mr / (Math.pow(1 + mr, n) - 1);
}

// Starting monthly SIP when the SIP rises by stepPct% at the start of every year, so that the corpus reaches `target` after `years`.
function goalStepSIPCalc(target, years, rate, stepPct) {
  var mr = rate / 100 / 12, n = Math.round(years * 12), g = (stepPct || 0) / 100;
  if (n <= 0) return target;
  var fv = 0, m; // future value of a first-year SIP of ₹1
  for (m = 1; m <= n; m++) {
    var yr = Math.floor((m - 1) / 12);
    fv += Math.pow(1 + g, yr) * Math.pow(1 + mr, n - m);
  }
  return fv > 0 ? target / fv : 0;
}

function recalcGoal(id) {
  var g = _goals.find(function(x) { return x.id === id; });
  if (!g) return;
  var netR = Math.max(0, g.returnRate - _globalER);
  var futureTarget = g.useInflation
    ? g.targetAmt * Math.pow(1 + g.inflationRate / 100, g.years)
    : g.targetAmt;
  var remaining = Math.max(0, futureTarget - g.savedAmt * Math.pow(1 + netR / 100, g.years));
  var sipNeeded = goalSIPCalc(remaining, g.years, netR);
  var stepStart = goalStepSIPCalc(remaining, g.years, netR, g.stepUp);
  var stepEnd = stepStart * Math.pow(1 + (g.stepUp || 0) / 100, Math.max(0, Math.ceil(g.years) - 1));
  var lumpNeeded = g.years > 0 ? remaining / Math.pow(1 + netR / 100, g.years) : remaining;
  var progress = futureTarget > 0 ? Math.min(100, (g.savedAmt / futureTarget) * 100) : 0;
  var gt = GOAL_TYPES[g.type] || GOAL_TYPES.custom;

  // Update card results
  var card = document.getElementById(id);
  if (!card) return;
  card.querySelector('.goal-res-future').textContent = fmt(futureTarget);
  card.querySelector('.goal-res-sip').textContent = fmt(sipNeeded) + '/mo';
  var _st = card.querySelector('.goal-res-step'), _se = card.querySelector('.goal-res-stepend');
  if (_st) _st.textContent = fmt(stepStart) + '/mo';
  if (_se) _se.textContent = fmt(stepEnd) + '/mo';
  var _sn = card.querySelector('.goal-step-note');
  if (_sn) _sn.textContent = (g.stepUp > 0 ? 'Start at ' + fmt(stepStart) + '/mo and raise it ' + g.stepUp + '% every year — that is ' + fmt(sipNeeded - stepStart) + '/mo less to begin with than a flat SIP' : 'Step-up is 0%, so this equals the flat SIP');
  card.querySelector('.goal-res-lump').textContent = fmt(lumpNeeded);
  var fill = card.querySelector('.goal-progress-fill');
  fill.style.width = progress.toFixed(1) + '%';
  fill.style.background = progress >= 80 ? '#1D9E75' : progress >= 40 ? '#F59E0B' : '#EF4444';
  card.querySelector('.goal-progress-pct').textContent = progress.toFixed(0) + '% saved';
  var statusChip = card.querySelector('.goal-status-chip');
  if (progress >= 100) {
    statusChip.textContent = '✅ Goal Funded'; statusChip.style.background = '#DCFCE7'; statusChip.style.color = '#166534';
  } else if (progress >= 50) {
    statusChip.textContent = '🟡 On Track'; statusChip.style.background = '#FEF9C3'; statusChip.style.color = '#854D0E';
  } else {
    statusChip.textContent = '🔴 Action Needed'; statusChip.style.background = '#FEE2E2'; statusChip.style.color = '#991B1B';
  }
  updateGoalSummary();
}

function renderGoals() {
  var wrap = document.getElementById('goal-cards-wrap');
  if (!wrap) return;
  if (_goals.length === 0) {
    wrap.innerHTML = '<div style="text-align:center;padding:2.5rem 1rem;background:#f9fafb;border-radius:14px;color:#9ca3af;font-size:13px;border:2px dashed #e5e7eb;margin-bottom:1rem;">'
      + '<div style="font-size:32px;margin-bottom:.5rem;">🎯</div>'
      + '<div style="font-weight:600;margin-bottom:.25rem;">No goals yet</div>'
      + '<div>Click "Add New Goal" below to start planning your financial future</div>'
      + '</div>';
    updateGoalSummary();
    return;
  }
  wrap.innerHTML = _goals.map(function(g) {
    var gt = GOAL_TYPES[g.type] || GOAL_TYPES.custom;
    var visible = (_goalFilter === 'all' || _goalFilter === g.type) ? '' : 'display:none;';
    return '<div class="goal-card" id="' + g.id + '" data-type="' + g.type + '" style="' + visible + '">'
      + '<div class="goal-card-hdr">'
      + '<div class="goal-icon-wrap" style="background:' + gt.bg + '">' + gt.icon + '</div>'
      + '<input class="goal-card-title" style="border:none;background:transparent;font-family:\'DM Sans\',sans-serif;font-size:14px;font-weight:700;color:var(--text);outline:none;flex:1;margin-left:8px;" value="' + g.name + '" oninput="updateGoalField(\'' + g.id + '\',\'name\',this.value)">'
      + '<button class="goal-delete" onclick="removeGoal(\'' + g.id + '\')">✕</button>'
      + '</div>'

      // Type selector
      + '<div style="margin-bottom:.9rem;">'
      + '<label style="font-size:10px;font-weight:700;color:var(--muted);letter-spacing:.06em;text-transform:uppercase;display:block;margin-bottom:6px;">Goal Type</label>'
      + '<div style="display:flex;gap:5px;flex-wrap:wrap;">'
      + Object.keys(GOAL_TYPES).map(function(t) {
          var tt = GOAL_TYPES[t];
          var sel = t === g.type ? 'background:' + tt.color + ';color:white;border-color:' + tt.color + ';' : '';
          return '<button style="padding:4px 10px;border-radius:20px;border:1.5px solid var(--border);background:white;font-size:11px;font-weight:500;cursor:pointer;font-family:inherit;transition:all .15s;' + sel + '" onclick="changeGoalType(\'' + g.id + '\',\'' + t + '\')">' + tt.icon + ' ' + tt.label + '</button>';
        }).join('')
      + '</div></div>'

      // Inputs
      + '<div class="goal-inputs">'
      + '<div class="goal-field"><label>Target Amount Today (₹)</label><input type="number" value="' + g.targetAmt + '" min="10000" step="10000" oninput="updateGoalField(\'' + g.id + '\',\'targetAmt\',this.value)"></div>'
      + '<div class="goal-field"><label>Already Saved (₹)</label><input type="number" value="' + g.savedAmt + '" min="0" step="10000" oninput="updateGoalField(\'' + g.id + '\',\'savedAmt\',this.value)"></div>'
      + '<div class="goal-field"><label>Years to Goal</label><input type="number" value="' + g.years + '" min="1" max="40" step="1" oninput="updateGoalField(\'' + g.id + '\',\'years\',this.value)"></div>'
      + '<div class="goal-field"><label>Expected Return (%)</label><input type="number" value="' + g.returnRate + '" min="4" max="20" step="0.5" oninput="updateGoalField(\'' + g.id + '\',\'returnRate\',this.value)"></div>'
      + '<div class="goal-field"><label>Inflation Rate (%)</label><input type="number" value="' + g.inflationRate + '" min="0" max="15" step="0.5" oninput="updateGoalField(\'' + g.id + '\',\'inflationRate\',this.value)"></div>'
      + '<div class="goal-field"><label>Annual SIP Step-up (%)</label><input type="number" value="' + (g.stepUp === undefined ? 10 : g.stepUp) + '" min="0" max="30" step="1" oninput="updateGoalField(\'' + g.id + '\',\'stepUp\',this.value)"></div>'
      + '<div class="goal-field"><label>Apply Inflation?</label>'
      + '<select onchange="updateGoalField(\'' + g.id + '\',\'useInflation\',this.value===\'true\')">'
      + '<option value="true"' + (g.useInflation ? ' selected' : '') + '>Yes — adjust for inflation</option>'
      + '<option value="false"' + (!g.useInflation ? ' selected' : '') + '>No — use today\'s value</option>'
      + '</select></div>'
      + '</div>'

      // Results
      + '<div class="goal-result">'
      + '<div><div class="goal-res-lbl">Future Cost</div><div class="goal-res-val goal-res-future" style="color:' + gt.color + '">—</div></div>'
      + '<div><div class="goal-res-lbl">Monthly SIP</div><div class="goal-res-val goal-res-sip" style="color:var(--brand)">—</div></div>'
      + '<div><div class="goal-res-lbl">Lumpsum Now</div><div class="goal-res-val goal-res-lump">—</div></div>'
      + '<div><div class="goal-res-lbl">Step-up SIP: start</div><div class="goal-res-val goal-res-step" style="color:#1D9E75">—</div></div>'
      + '<div><div class="goal-res-lbl">Step-up SIP: last year</div><div class="goal-res-val goal-res-stepend">—</div></div>'
      + '</div>'
      + '<div class="goal-step-note" style="font-size:11.5px;color:var(--muted);margin:6px 2px 0;line-height:1.5;"></div>'

      // Progress
      + '<div class="goal-progress-wrap">'
      + '<div class="goal-progress-label"><span>Savings Progress</span><span class="goal-progress-pct">0%</span></div>'
      + '<div class="goal-progress-track"><div class="goal-progress-fill" style="width:0%"></div></div>'
      + '<span class="goal-status-chip" style="background:#FEE2E2;color:#991B1B;">🔴 Action Needed</span>'
      + '</div>'
      + '</div>';
  }).join('');

  // Recalc all
  _goals.forEach(function(g) { recalcGoal(g.id); });
  updateGoalSummary();
}

function changeGoalType(id, newType) {
  var g = _goals.find(function(x) { return x.id === id; });
  if (!g) return;
  g.type = newType;
  g.inflationRate = GOAL_TYPES[newType].inflationDefault;
  // Heading follows the goal type, unless the user has typed their own name
  if (!g.nameEdited) {
    var num = (String(g.id).match(/\d+$/) || [''])[0];
    g.name = GOAL_TYPES[newType].label + ' Goal' + (num ? ' ' + num : '');
  }
  renderGoals();
}

function filterGoals(type, el) {
  _goalFilter = type;
  document.querySelectorAll('.gtc').forEach(function(c) { c.classList.remove('active'); });
  el.classList.add('active');
  document.querySelectorAll('.goal-card').forEach(function(card) {
    card.style.display = (type === 'all' || card.dataset.type === type) ? '' : 'none';
  });
}

function updateGoalSummary() {
  var totalSIP = 0, totalCorpus = 0, totalStep = 0;
  _goals.forEach(function(g) {
    var netR = Math.max(0, g.returnRate - _globalER);
    var futureTarget = g.useInflation
      ? g.targetAmt * Math.pow(1 + g.inflationRate / 100, g.years)
      : g.targetAmt;
    var remaining = Math.max(0, futureTarget - g.savedAmt * Math.pow(1 + netR / 100, g.years));
    totalSIP += goalSIPCalc(remaining, g.years, netR);
    totalStep += goalStepSIPCalc(remaining, g.years, netR, g.stepUp);
    totalCorpus += futureTarget;
  });
  document.getElementById('gs-count').textContent  = _goals.length;
  document.getElementById('gs-sip').textContent    = fmt(totalSIP) + '/mo';
  document.getElementById('gs-corpus').textContent = fmt(totalCorpus);
  var _gss = document.getElementById('gs-step'); if (_gss) _gss.textContent = fmt(totalStep) + '/mo';

  // Update WhatsApp message
  var wa = document.getElementById('goals-wa-btn');
  if (wa && _goals.length > 0) {
    var goalList = _goals.map(function(g) { return GOAL_TYPES[g.type].icon + ' ' + g.name + ' (' + g.years + ' yrs)'; }).join(', ');
    wa.href = 'https://wa.me/919731094521?text=' + encodeURIComponent('Hi Nikhil! I set up ' + _goals.length + ' goals in the Goal Planner: ' + goalList + '. Total SIP needed: ' + fmt(totalSIP) + '/mo flat, or ' + fmt(totalStep) + '/mo to start with a yearly step-up. Can you help me invest?');
  }
}

// Seed with 3 example goals on first load
function initGoalPlanner() {
  if (_goals.length > 0) return;
  var seeds = [
    { type:'education', name:"Child's Higher Education", targetAmt:1500000, savedAmt:50000, years:12, returnRate:12, inflationRate:10, useInflation:true, stepUp:10 },
    { type:'home',      name:"Down Payment for Home",    targetAmt:1600000, savedAmt:200000, years:5, returnRate:12, inflationRate:8, useInflation:true, stepUp:10 },
    { type:'retirement',name:"Retirement Corpus",        targetAmt:10000000,savedAmt:500000, years:25, returnRate:12, inflationRate:6, useInflation:true, stepUp:10 },
  ];
  seeds.forEach(function(s) {
    _goalIdCounter++;
    s.id = 'goal-' + _goalIdCounter;
    _goals.push(s);
  });
  renderGoals();
}

// Call initGoalPlanner when the Goals tab is opened
var _origShowCalc2 = window.showCalc;
window.showCalc = function(id, e) {
  _origShowCalc2(id, e);
  if (id === 'goals') initGoalPlanner();
};
