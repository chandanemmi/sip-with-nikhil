
// ════════════════════════════════════════
//  SECURE AUTH + PROFILE + DASHBOARD
// ════════════════════════════════════════
var AUTH_KEY  = 'nw_user_v2';
var PLANS_KEY = 'nw_plans_v2';
var _currentOTP = null;
var _resendInterval = null;
var _pendingEmail = '';

// ── Storage helpers (encrypted-ish via btoa for obfuscation) ──
function saveUser(data) {
  try { localStorage.setItem(AUTH_KEY, btoa(unescape(encodeURIComponent(JSON.stringify(data))))); } catch(e){}
}
function loadUser() {
  try {
    var raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    // Support both old plain JSON and new encoded
    try { return JSON.parse(decodeURIComponent(escape(atob(raw)))); }
    catch(e) { return JSON.parse(raw); }
  } catch(e) { return null; }
}
function clearUser() { try { localStorage.removeItem(AUTH_KEY); } catch(e){} }

function savePlans(plans) {
  try { localStorage.setItem(PLANS_KEY, JSON.stringify(plans)); } catch(e){}
}
function loadPlans() {
  try { var d = localStorage.getItem(PLANS_KEY); return d ? JSON.parse(d) : []; } catch(e) { return []; }
}

// ── Nav state ──
function updateNavAuth() {
  var user = loadUser();
  var loginBtn = document.getElementById('nav-login-btn');
  var pill     = document.getElementById('nav-user-pill');
  var avatar   = document.getElementById('nav-avatar');
  var nameEl   = document.getElementById('nav-user-name');
  if (user && user.email) {
    loginBtn.style.display = 'none';
    pill.classList.add('visible');
    var displayName = user.name || user.email.split('@')[0];
    avatar.textContent = displayName.substring(0,2).toUpperCase();
    nameEl.textContent = displayName.split(' ')[0];
  } else {
    loginBtn.style.display = '';
    pill.classList.remove('visible');
  }
}

// ── Auth Modal ──
function openAuth() {
  var user = loadUser();
  if (user && user.email) { openDashboard(); return; }
  showAuthStep('email');
  document.getElementById('auth-overlay').classList.add('show');
  overlayOpen();
  setTimeout(function(){ var e=document.getElementById('auth-email'); if(e) e.focus(); }, 350);
}
function closeAuth() {
  document.getElementById('auth-overlay').classList.remove('show');
  overlayClose();
  clearInterval(_resendInterval);
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('auth-overlay')) closeAuth();
}

var AUTH_STEPS = ['email','otp','profile1','profile2','profile3','success'];
function showAuthStep(name) {
  AUTH_STEPS.forEach(function(s){
    var el = document.getElementById('auth-step-'+s);
    if (el) el.style.display = (s===name) ? '' : 'none';
  });
  if (name !== 'email') {
    var el = document.getElementById('auth-step-'+name);
    if (el) { el.style.animation='none'; el.offsetHeight; el.style.animation='authSlideIn .3s ease forwards'; }
  }
}

// ── Google Sign-In (simulated — swap for real Firebase/Google OAuth) ──
function googleSignIn() {
  setLoading('google-btn-id', true); // no actual spinner on google btn, just UX
  var mockEmail = 'user@gmail.com';
  var mockName  = 'Google User';
  setTimeout(function(){
    _pendingEmail = mockEmail;
    var existing = loadUser();
    if (existing && existing.email === mockEmail && existing.profileComplete) {
      finishLogin(existing);
    } else {
      // Pre-fill email, go to profile setup
      document.getElementById('auth-email').value = mockEmail;
      document.getElementById('p-name').value = mockName;
      showAuthStep('profile1');
    }
    showDemoToast('✓ Google sign-in simulated for ' + mockEmail);
  }, 800);
}

// ── Email OTP Flow ──
function sendOTP() {
  var emailEl = document.getElementById('auth-email');
  var email   = emailEl.value.trim();
  var errEl   = document.getElementById('email-err');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailEl.classList.add('error'); errEl.classList.add('show'); return;
  }
  emailEl.classList.remove('error'); errEl.classList.remove('show');
  _pendingEmail = email;
  setLoading('email-btn', true);
  setTimeout(function(){
    _currentOTP = String(Math.floor(100000 + Math.random()*900000));
    console.log('%c[NikhilWealth] OTP → ' + _currentOTP, 'color:#1D9E75;font-size:18px;font-weight:bold;');
    showDemoToast('🔐 OTP: ' + _currentOTP);
    setLoading('email-btn', false);
    document.getElementById('otp-email-display').textContent = email;
    showAuthStep('otp');
    startResendTimer();
    setupOTPBoxes();
  }, 900);
}

function verifyOTP() {
  var entered = Array.from(document.querySelectorAll('.otp-box')).map(function(b){return b.value;}).join('');
  var errEl = document.getElementById('otp-err');
  if (entered.length < 6) { errEl.textContent='Enter all 6 digits.'; errEl.classList.add('show'); return; }
  setLoading('otp-btn', true);
  setTimeout(function(){
    if (entered === _currentOTP) {
      setLoading('otp-btn', false);
      errEl.classList.remove('show');
      clearInterval(_resendInterval);
      // Check if returning user
      var existing = loadUser();
      if (existing && existing.email === _pendingEmail && existing.profileComplete) {
        finishLogin(existing);
      } else {
        // New user — go to profile setup
        if (existing && existing.email === _pendingEmail) {
          populateProfileForms(existing);
        }
        showAuthStep('profile1');
        setTimeout(function(){ var e=document.getElementById('p-name'); if(e)e.focus(); }, 200);
      }
    } else {
      setLoading('otp-btn', false);
      errEl.textContent='Incorrect code. Try again.'; errEl.classList.add('show');
      document.querySelectorAll('.otp-box').forEach(function(b){
        b.style.borderColor='#e74c3c';
        setTimeout(function(){ b.style.borderColor=''; }, 1200);
      });
    }
  }, 700);
}

function finishLogin(user) {
  saveUser(user);
  updateNavAuth();
  var nameEl = document.getElementById('success-name');
  if (nameEl) nameEl.textContent = user.name || user.email.split('@')[0];
  showAuthStep('success');
}

function backToEmail() {
  clearInterval(_resendInterval);
  showAuthStep('email');
  setTimeout(function(){ document.getElementById('auth-email').focus(); }, 100);
}

// ── Profile Steps ──
function profileStep1Next() {
  var name = document.getElementById('p-name').value.trim();
  var age  = document.getElementById('p-age').value.trim();
  if (!name) { document.getElementById('p-name').classList.add('error'); document.getElementById('p-name').focus(); return; }
  document.getElementById('p-name').classList.remove('error');
  showAuthStep('profile2');
  setTimeout(function(){ document.getElementById('p-income').focus(); }, 150);
}
function profileStep2Next() {
  showAuthStep('profile3');
}
function profileStep3Next() {
  var goals = Array.from(document.querySelectorAll('.goal-chip.selected')).map(function(c){ return c.textContent.trim(); });
  var user = {
    email:           _pendingEmail,
    name:            document.getElementById('p-name').value.trim() || _pendingEmail.split('@')[0],
    age:             document.getElementById('p-age').value.trim() || '—',
    city:            document.getElementById('p-city').value.trim() || '—',
    income:          document.getElementById('p-income').value.trim() || '0',
    sip:             document.getElementById('p-sip').value.trim() || '0',
    risk:            document.getElementById('p-risk').value || 'Moderate',
    goals:           goals,
    profileComplete: true,
    loginTime:       Date.now(),
    visits:          ((loadUser()||{visits:0}).visits||0) + 1
  };
  saveUser(user);
  updateNavAuth();
  var nameEl = document.getElementById('success-name');
  if (nameEl) nameEl.textContent = user.name.split(' ')[0];
  showAuthStep('success');
}

function toggleGoal(el) { el.classList.toggle('selected'); }

function populateProfileForms(user) {
  if (user.name)   document.getElementById('p-name').value   = user.name;
  if (user.age)    document.getElementById('p-age').value    = user.age;
  if (user.city)   document.getElementById('p-city').value   = user.city;
  if (user.income) document.getElementById('p-income').value = user.income;
  if (user.sip)    document.getElementById('p-sip').value    = user.sip;
  if (user.risk)   document.getElementById('p-risk').value   = user.risk;
  if (user.goals)  {
    document.querySelectorAll('.goal-chip').forEach(function(c){
      if (user.goals.indexOf(c.textContent.trim()) > -1) c.classList.add('selected');
    });
  }
}

function openEditProfile() {
  var user = loadUser();
  if (!user) return;
  _pendingEmail = user.email;
  populateProfileForms(user);
  closeDashboard();
  showAuthStep('profile1');
  document.getElementById('auth-overlay').classList.add('show');
  overlayOpen();
}

// ── OTP helpers ──
function setupOTPBoxes() {
  var boxes = document.querySelectorAll('.otp-box');
  boxes.forEach(function(b, i){
    b.value = '';
    b.oninput  = function(){ if(b.value.length===1 && i<boxes.length-1) boxes[i+1].focus(); document.getElementById('otp-err').classList.remove('show'); };
    b.onkeydown= function(e){ if(e.key==='Backspace'&&!b.value&&i>0) boxes[i-1].focus(); if(e.key==='Enter') verifyOTP(); };
    b.onpaste  = function(e){ var p=(e.clipboardData||window.clipboardData).getData('text').replace(/\D/g,'').slice(0,6); if(p.length>=6){ boxes.forEach(function(bx,j){ bx.value=p[j]||''; }); boxes[5].focus(); e.preventDefault(); }};
  });
  setTimeout(function(){ boxes[0].focus(); }, 100);
}
function resendOTP() {
  _currentOTP = String(Math.floor(100000 + Math.random()*900000));
  console.log('%c[NikhilWealth] Resent OTP → ' + _currentOTP, 'color:#1D9E75;font-size:18px;font-weight:bold;');
  showDemoToast('🔐 New OTP: ' + _currentOTP);
  startResendTimer();
}
function startResendTimer() {
  clearInterval(_resendInterval);
  var btn = document.getElementById('resend-btn');
  var secs = 30; btn.disabled = true;
  btn.innerHTML = 'Resend in <span id="resend-timer">30</span>s';
  _resendInterval = setInterval(function(){
    secs--;
    var t = document.getElementById('resend-timer');
    if (t) t.textContent = secs;
    if (secs <= 0) { clearInterval(_resendInterval); btn.disabled=false; btn.innerHTML='Resend code'; }
  }, 1000);
}
function clearAuthErr(id){ var el=document.getElementById(id); if(el) el.classList.remove('show'); var inp=document.getElementById('auth-email'); if(inp) inp.classList.remove('error'); }

// ── Logout ──
function logoutUser() {
  nwConfirm('Sign out of your account?', function() {
    clearUser();
    updateNavAuth();
    closeDashboard();
    showDemoToast('👋 Signed out successfully');
  });
}

// ── Dashboard ──
function openDashboard() {
  var user = loadUser();
  if (!user || !user.email) { openAuth(); return; }
  renderDashboard(user);
  document.getElementById('dash-overlay').classList.add('show');
  overlayOpen();
}
function closeDashboard() {
  document.getElementById('dash-overlay').classList.remove('show');
  overlayClose();
}
function renderDashboard(user) {
  // Hero
  var displayName = user.name || user.email.split('@')[0];
  document.getElementById('dash-name').textContent = 'Hello, ' + displayName + ' 👋';
  document.getElementById('dash-email').textContent = user.email;
  var sipAmt = user.sip ? '₹' + Number(user.sip).toLocaleString('en-IN') : '₹0';
  document.getElementById('dash-sip-total').textContent = sipAmt;
  document.getElementById('dash-risk-val').textContent = user.risk || '—';
  // Profile card
  document.getElementById('dp-name').textContent   = user.name   || '—';
  document.getElementById('dp-age').textContent    = user.age    ? user.age + ' yrs' : '—';
  document.getElementById('dp-city').textContent   = user.city   || '—';
  document.getElementById('dp-email').textContent  = user.email;
  document.getElementById('dp-income').textContent = user.income ? '₹' + Number(user.income).toLocaleString('en-IN') + '/mo' : '—';
  document.getElementById('dp-sip').textContent    = sipAmt;
  document.getElementById('dp-risk').textContent   = user.risk || '—';
  // Goals
  var goalsEl = document.getElementById('dp-goals');
  goalsEl.innerHTML = '';
  var goals = user.goals && user.goals.length ? user.goals : [];
  if (goals.length) {
    goals.forEach(function(g){ var t=document.createElement('span'); t.className='dash-goal-tag'; t.textContent=g; goalsEl.appendChild(t); });
  } else {
    goalsEl.innerHTML = '<span style="font-size:12px;color:var(--muted);">No goals set yet.</span>';
  }
  // Plans
  renderPlans();
  // Plans count
  var plans = loadPlans();
  document.getElementById('dash-plans-count').textContent = plans.length;
}
function renderPlans() {
  var plans = loadPlans();
  var container = document.getElementById('dash-plans-list');
  if (!plans.length) {
    container.innerHTML = '<div class="dash-empty"><div class="dash-empty-icon">📊</div><p>No saved plans yet. Use the calculators on the main page and click <strong>"Save my plan"</strong> to store results here.</p></div>';
    return;
  }
  container.innerHTML = '';
  plans.forEach(function(plan, idx){
    var card = document.createElement('div');
    card.className = 'plan-card';
    var d = new Date(plan.savedAt);
    var dateStr = d.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'});
    card.innerHTML = '<div class="plan-card-left"><div class="plan-card-name">' + escHtml(plan.name) + '</div><div class="plan-card-meta">' + escHtml(plan.type) + ' · Saved ' + dateStr + '</div><div style="margin-top:6px;font-size:12px;color:var(--muted);">' + escHtml(plan.summary) + '</div></div><div style="text-align:right;"><div class="plan-card-sip">' + escHtml(plan.value) + '</div><button class="plan-del-btn" onclick="deletePlan('+idx+')" title="Delete">🗑</button></div>';
    container.appendChild(card);
  });
}
function deletePlan(idx) {
  var plans = loadPlans();
  plans.splice(idx, 1);
  savePlans(plans);
  renderPlans();
  var plans2 = loadPlans();
  document.getElementById('dash-plans-count').textContent = plans2.length;
}

// ── Save Plan (called from calculator area) ──
function savePlan(planData) {
  var user = loadUser();
  if (!user || !user.email) { showDemoToast('Please log in to save plans'); openAuth(); return; }
  var plans = loadPlans();
  plans.unshift({ name: planData.name, type: planData.type, value: planData.value, summary: planData.summary, savedAt: Date.now() });
  savePlans(plans);
  showDemoToast('✅ Plan saved! View in your Dashboard.');
  updateNavAuth();
}

// ── Hint for save plan button ──
function showSavePlanHint() {
  showDemoToast('💡 Run any calculator below, then click "Save my plan"');
  document.getElementById('calculators') && document.getElementById('calculators').scrollIntoView({behavior:'smooth'});
}

// ── Helpers ──
function setLoading(btnId, on) {
  var btn = document.getElementById(btnId); if(!btn) return;
  btn.classList.toggle('loading', on); btn.disabled = on;
}
function showDemoToast(msg) {
  var t = document.createElement('div');
  t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1a1a1a;color:white;padding:10px 20px;border-radius:20px;font-size:13px;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25);transition:opacity .4s;white-space:nowrap;max-width:90vw;text-align:center;';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function(){ t.style.opacity='0'; setTimeout(function(){ t.remove(); },400); }, 4500);
}
function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
