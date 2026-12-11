
// ════════════════════════════════════════
//  FAMILY TOOL — OVERLAY OPEN/CLOSE
// ════════════════════════════════════════
function openFamilyTool() {
  document.getElementById('family-tool-overlay').style.transform = 'translateX(0)';
  fmtoRenderMembers();
  // Ensure mouse wheel scrolls the inner panel, not the page behind
  var inner = document.getElementById('family-tool-inner');
  inner._wheelHandler = function(e) {
    e.stopPropagation();
    inner.scrollTop += e.deltaY;
  };
  inner.addEventListener('wheel', inner._wheelHandler, { passive: true });
}
function closeFamilyTool() {
  document.getElementById('family-tool-overlay').style.transform = 'translateX(100%)';
  // Clean up wheel listener
  var inner = document.getElementById('family-tool-inner');
  if (inner._wheelHandler) {
    inner.removeEventListener('wheel', inner._wheelHandler);
    inner._wheelHandler = null;
  }
}

// ════════════════════════════════════════
//  FAMILY TOOL — LOGIC (all prefixed fmto)
// ════════════════════════════════════════
var fmtoStep = 1;
var fmtoMembers = [];
var fmtoMemberCount = 0;
var FMTO_GOALS = ['Education','Marriage','Retirement','Home','Travel','Business'];

function fmtoFmt(n) {
  n = Math.round(n);
  if (n >= 10000000) return '₹' + (n/10000000).toFixed(2) + 'Cr';
  if (n >= 100000)   return '₹' + (n/100000).toFixed(2) + 'L';
  if (n >= 1000)     return '₹' + (n/1000).toFixed(1) + 'K';
  return '₹' + n.toLocaleString('en-IN');
}
function fmtoFmtPlain(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function fmtoVal(id) { return parseFloat(document.getElementById(id) && document.getElementById(id).value) || 0; }
function fmtoSval(id) { var el = document.getElementById(id); return el ? el.value : ''; }

function fmtoGoStep(n) {
  document.getElementById('fmto-step-' + fmtoStep).classList.remove('active');
  var nextEl = document.getElementById('fmto-step-' + n);
  if (nextEl) { nextEl.classList.add('active'); }
  ['1','2','3','4','5'].forEach(function(i) {
    var el = document.getElementById('fmto-ps-' + i);
    el.classList.remove('active','done');
    if (parseInt(i) < n) el.classList.add('done');
    else if (parseInt(i) === n) el.classList.add('active');
  });
  fmtoStep = n;
  document.getElementById('family-tool-inner').scrollTo({ top: 0, behavior: 'smooth' });
}

function fmtoAddMember() {
  fmtoMemberCount++;
  fmtoMembers.push({ id: 'fmto-m-' + fmtoMemberCount, goals: [] });
  fmtoRenderMembers();
}
function fmtoRemoveMember(id) {
  fmtoMembers = fmtoMembers.filter(function(m) { return m.id !== id; });
  fmtoRenderMembers();
}
function fmtoToggleGoal(mId, goal, el) {
  var m = fmtoMembers.find(function(x) { return x.id === mId; });
  if (!m) return;
  var idx = m.goals.indexOf(goal);
  if (idx > -1) { m.goals.splice(idx, 1); el.classList.remove('sel'); }
  else { m.goals.push(goal); el.classList.add('sel'); }
}
function fmtoRenderMembers() {
  var wrap = document.getElementById('fmto-members-list');
  wrap.innerHTML = fmtoMembers.map(function(m, i) {
    var chips = FMTO_GOALS.map(function(g) {
      var sel = m.goals.indexOf(g) > -1 ? ' sel' : '';
      return '<button class="fmto-gc'+sel+'" onclick="fmtoToggleGoal(\''+m.id+'\',\''+g+'\',this)">'+g+'</button>';
    }).join('');
    return '<div class="fmto-member" id="'+m.id+'">'
      + '<div class="fmto-member-hdr"><span class="fmto-member-num">Member '+(i+1)+'</span><button class="fmto-member-rm" onclick="fmtoRemoveMember(\''+m.id+'\')">✕ Remove</button></div>'
      + '<div class="fmto-row"><div class="fmto-field"><label>Name</label><input type="text" id="'+m.id+'-name" placeholder="e.g. Priya"></div>'
      + '<div class="fmto-field"><label>Age</label><input type="number" id="'+m.id+'-age" placeholder="28" min="0" max="100"></div></div>'
      + '<div class="fmto-row"><div class="fmto-field"><label>Relationship</label><select id="'+m.id+'-rel"><option>Spouse</option><option>Child</option><option>Parent</option><option>Sibling</option><option>Other</option></select></div>'
      + '<div class="fmto-field"><label>Education Status</label><select id="'+m.id+'-edu"><option>School</option><option>College</option><option>Working</option><option>Homemaker</option><option>Retired</option></select></div></div>'
      + '<div class="fmto-row"><div class="fmto-field"><label>Monthly Expense (₹)</label><div class="fmto-pfx"><span>₹</span><input type="number" id="'+m.id+'-exp" placeholder="5000" min="0"></div></div>'
      + '<div class="fmto-field"><label>Monthly Income (₹)</label><div class="fmto-pfx"><span>₹</span><input type="number" id="'+m.id+'-inc" placeholder="0" min="0"></div></div></div>'
      + '<div class="fmto-field"><label style="display:block;margin-bottom:6px;">Future Goals</label><div class="fmto-goal-chips">'+chips+'</div></div>'
      + '</div>';
  }).join('');
}
fmtoRenderMembers();

function fmtoLiveTotal() {
  var total = fmtoGetExpTotal();
  var income = fmtoVal('fmto-income');
  var remain = income - total;
  document.getElementById('fmto-live-total').textContent = fmtoFmtPlain(total);
  var remEl = document.getElementById('fmto-live-remain');
  remEl.textContent = fmtoFmtPlain(remain);
  remEl.style.color = remain >= 0 ? '#15803d' : '#dc2626';
}
function fmtoGetExpTotal() {
  return fmtoVal('fmto-e-rent') + fmtoVal('fmto-e-school') + fmtoVal('fmto-e-vemi') + fmtoVal('fmto-e-ins') + fmtoVal('fmto-e-other-fixed')
       + fmtoVal('fmto-e-grocery') + fmtoVal('fmto-e-transport') + fmtoVal('fmto-e-utilities') + fmtoVal('fmto-e-medical') + fmtoVal('fmto-e-shopping')
       + fmtoVal('fmto-e-ott') + fmtoVal('fmto-e-dining') + fmtoVal('fmto-e-impulse') + fmtoVal('fmto-e-entertain');
}
function fmtoGetLeakage() {
  return fmtoVal('fmto-e-ott') + fmtoVal('fmto-e-dining') + fmtoVal('fmto-e-impulse') + fmtoVal('fmto-e-entertain');
}
function fmtoGetAllGoals() {
  var goals = [];
  fmtoMembers.forEach(function(m) {
    m.goals.forEach(function(g) {
      var name = (document.getElementById(m.id+'-name') && document.getElementById(m.id+'-name').value) || 'Member';
      var age  = parseInt((document.getElementById(m.id+'-age') && document.getElementById(m.id+'-age').value) || 0);
      goals.push({ goal: g, member: name, age: age });
    });
  });
  return goals;
}

var FMTO_LEAD=false;
function fmtoShowLeadGate() { if(FMTO_LEAD){fmtoGenReport();return;} document.getElementById('fmto-lead-gate').classList.add('show'); }
function fmtoSubmitLead() {
  var name  = document.getElementById('fmto-lead-name').value.trim();
  var phone = document.getElementById('fmto-lead-phone').value.trim();
  if (!name || phone.length < 10) { alert('Please enter your name and a valid 10-digit number.'); return; }
  document.getElementById('fmto-lead-gate').classList.remove('show');
  FMTO_LEAD=true;
  fmtoGenReport();
}
function fmtoSkipLead() { document.getElementById('fmto-lead-gate').classList.remove('show'); FMTO_LEAD=true; fmtoGenReport(); }

function fmtoSipFV(monthly, years, rate) {
  var mr = rate/100/12, n = years*12;
  if (mr === 0) return monthly * n;
  return monthly * ((Math.pow(1+mr, n) - 1) / mr) * (1 + mr);
}

function fmtoGenReport() {
  for (var i = 1; i <= 4; i++) { var s = document.getElementById('fmto-step-' + i); if (s) s.style.display = 'none'; }
  document.getElementById('fmto-progress-wrap').style.display = 'none';
  document.getElementById('fmto-dashboard').style.display = 'block';
  document.getElementById('family-tool-inner').scrollTo({ top: 0, behavior: 'smooth' });

  var income   = fmtoVal('fmto-income');
  var name     = (document.getElementById('fmto-name') && document.getElementById('fmto-name').value) || 'Friend';
  var age      = fmtoVal('fmto-age');
  var city     = (document.getElementById('fmto-city') && document.getElementById('fmto-city').value) || 'India';
  var expenses = fmtoGetExpTotal();
  var leakage  = fmtoGetLeakage();
  var savings  = income - expenses;
  var savRate  = income > 0 ? (savings/income)*100 : 0;
  var curSIP   = fmtoVal('fmto-inv-sip');
  var hasTerm  = fmtoSval('fmto-inv-term') === 'yes';
  var hasHealth = fmtoSval('fmto-inv-health') === 'yes';
  var termAmt  = fmtoVal('fmto-inv-term-amt');
  var healthAmt = fmtoVal('fmto-inv-health-amt');
  var fixed    = fmtoVal('fmto-e-rent') + fmtoVal('fmto-e-school') + fmtoVal('fmto-e-vemi') + fmtoVal('fmto-e-ins') + fmtoVal('fmto-e-other-fixed');
  var variable = fmtoVal('fmto-e-grocery') + fmtoVal('fmto-e-transport') + fmtoVal('fmto-e-utilities') + fmtoVal('fmto-e-medical') + fmtoVal('fmto-e-shopping');
  var goals    = fmtoGetAllGoals();

  document.getElementById('fmto-d-name').textContent    = name + ' · ' + city;
  document.getElementById('fmto-d-income').textContent   = fmtoFmtPlain(income);
  document.getElementById('fmto-d-expenses').textContent = fmtoFmtPlain(expenses);
  document.getElementById('fmto-d-savings').textContent  = fmtoFmtPlain(Math.max(0, savings));

  // Progress done
  ['1','2','3','4'].forEach(function(i) {
    document.getElementById('fmto-ps-' + i).classList.add('done');
    document.getElementById('fmto-ps-' + i).classList.remove('active');
  });
  document.getElementById('fmto-ps-5').classList.add('active');

  // Savings meters
  var mHtml = '';
  [{label:'Savings Rate',val:Math.max(0,savRate),max:40,color:savRate>=20?'#1D9E75':savRate>=10?'#d97706':'#e53e3e',target:'20%+ recommended'},
   {label:'Expense Ratio',val:income>0?(expenses/income)*100:100,max:100,color:expenses/income>0.8?'#e53e3e':expenses/income>0.6?'#d97706':'#3b82f6',target:'Keep below 70%'},
   {label:'Leakage %',val:income>0?(leakage/income)*100:0,max:100,color:leakage/income>0.15?'#e53e3e':'#1D9E75',target:'Keep below 10%'},
  ].forEach(function(m) {
    var pct = Math.min(100,(m.val/m.max)*100);
    mHtml += '<div class="fmto-meter-wrap"><div class="fmto-meter-lbl"><span>'+m.label+'</span><span style="color:'+m.color+'">'+m.val.toFixed(1)+'% <span style="font-size:10px;color:#6b7a74;font-weight:400">— '+m.target+'</span></span></div><div class="fmto-meter-track"><div class="fmto-meter-fill" style="width:'+pct+'%;background:'+m.color+';"></div></div></div>';
  });
  document.getElementById('fmto-savings-meters').innerHTML = mHtml;

  // Charts
  fmtoBarChart(income, fixed, variable, leakage, savings);
  fmtoPieChart(fixed, variable, leakage);

  // Insights
  var ins = [];
  if (leakage > 0) ins.push({type:'warn',icon:'🚰',title:'Money is leaking!',text:'You spend '+fmtoFmtPlain(leakage)+'/mo on non-essential items. Reducing by 50% frees up '+fmtoFmtPlain(leakage/2)+' for SIP.'});
  if (savRate < 20 && savings > 0) ins.push({type:'warn',icon:'⚠️',title:'Savings rate too low',text:'You are saving only '+savRate.toFixed(1)+'% of income. Aim for 20%+. Try saving '+fmtoFmtPlain(income*0.2-savings)+' more per month.'});
  if (savRate >= 20) ins.push({type:'green',icon:'✅',title:'Great savings discipline!',text:'You are saving '+savRate.toFixed(1)+'% of income — above the 20% benchmark. Consider increasing SIP by 10% each year.'});
  if (curSIP === 0) ins.push({type:'red',icon:'❌',title:'No SIP detected',text:'Starting even ₹2,000/month for 20 years at 12% p.a. can build over ₹20 Lakhs.'});
  if (curSIP > 0 && curSIP < savings*0.5) ins.push({type:'blue',icon:'💡',title:'SIP can be higher',text:'Your SIP is '+fmtoFmtPlain(curSIP)+'/mo but you can afford up to '+fmtoFmtPlain(savings*0.5)+'/mo.'});
  if (!hasTerm) ins.push({type:'red',icon:'⚠️',title:'No Term Insurance!',text:'Recommended cover: '+fmtoFmtPlain(income*12*10)+' (10× annual income). Contact Nikhil to get covered.'});
  if (!hasHealth) ins.push({type:'red',icon:'🏥',title:'No Health Insurance!',text:'A single hospitalisation can cost ₹2–5 Lakhs. A ₹10L family floater costs ₹8,000–15,000/year.'});
  if (savings <= 0) ins.push({type:'red',icon:'🔴',title:'Expenses exceed income!',text:'You are spending '+fmtoFmtPlain(Math.abs(savings))+' more than you earn each month. Cut leakage expenses immediately.'});
  document.getElementById('fmto-insights-wrap').innerHTML = ins.map(function(x) {
    return '<div class="fmto-insight '+x.type+'"><div class="fmto-insight-icon">'+x.icon+'</div><div><div class="fmto-ins-title">'+x.title+'</div><div class="fmto-ins-text">'+x.text+'</div></div></div>';
  }).join('');

  // SIP chart
  fmtoSIPChart(curSIP, savings, age);

  // SIP recs
  document.getElementById('fmto-sip-recs').innerHTML = fmtoBuildSIPRecs(savings, age, goals, curSIP);

  // Insurance
  var insHtml = '';
  if (hasTerm) {
    var needed = income*12*10;
    insHtml += '<div class="fmto-ins-alert '+(termAmt>=needed?'ok':'danger')+'"><div class="fmto-ins-alert-icon">'+(termAmt>=needed?'✅':'⚠️')+'</div><div><div class="fmto-ins-alert-title">Term Insurance: '+(termAmt>=needed?'Adequate':'Under-covered')+'</div><p>'+(termAmt>=needed?'Your cover meets the recommended 10× annual income threshold.':'Your cover of '+fmtoFmtPlain(termAmt)+' is below the recommended '+fmtoFmtPlain(needed)+'. Consider topping up.')+'</p></div></div>';
  } else {
    insHtml += '<div class="fmto-ins-alert danger"><div class="fmto-ins-alert-icon">🚨</div><div><div class="fmto-ins-alert-title">No Term Life Insurance!</div><p>A ₹1 Crore term plan costs just ₹700–900/month for a 30-year-old. Contact Nikhil to get covered today.</p></div></div>';
  }
  if (hasHealth) {
    insHtml += '<div class="fmto-ins-alert '+(healthAmt>=500000?'ok':'danger')+'"><div class="fmto-ins-alert-icon">'+(healthAmt>=500000?'✅':'⚠️')+'</div><div><div class="fmto-ins-alert-title">Health Insurance: '+(healthAmt>=500000?'Adequate':'Increase cover')+'</div><p>'+(healthAmt>=500000?'Good coverage. Consider a Super Top-up for catastrophic expenses.':'Your cover of '+fmtoFmtPlain(healthAmt)+' may not be sufficient. Consider upgrading to ₹10L+.')+'</p></div></div>';
  } else {
    insHtml += '<div class="fmto-ins-alert danger"><div class="fmto-ins-alert-icon">🏥</div><div><div class="fmto-ins-alert-title">No Health Insurance!</div><p>A ₹10L family floater costs ₹800–1,200/month. This is non-negotiable protection.</p></div></div>';
  }
  document.getElementById('fmto-ins-check').innerHTML = insHtml;

  // Goals
  if (goals.length > 0) {
    document.getElementById('fmto-goals-title').style.display = 'flex';
    document.getElementById('fmto-goals-wrap').innerHTML = goals.map(function(g) {
      var yrs = g.goal==='Education'?Math.max(3,18-(g.age||5)):g.goal==='Marriage'?Math.max(3,25-(g.age||20)):g.goal==='Retirement'?Math.max(5,60-(g.age||30)):g.goal==='Home'?7:5;
      var sipNeeded = g.goal==='Education'?5000:g.goal==='Marriage'?8000:g.goal==='Retirement'?10000:6000;
      var fv = fmtoSipFV(sipNeeded, yrs, 12);
      var canAfford = sipNeeded <= Math.max(0, savings - curSIP);
      return '<div class="fmto-card" style="border-left:4px solid '+(canAfford?'#1D9E75':'#d97706')+';">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:.6rem;">'
        + '<div><div style="font-size:11px;font-weight:700;color:#6b7a74;text-transform:uppercase;letter-spacing:.06em;">'+g.member+' · '+g.goal+'</div><div style="font-family:\'DM Serif Display\',serif;font-size:16px;margin-top:2px;">In ~'+yrs+' years</div></div>'
        + '<div style="text-align:right;"><div style="font-size:10px;color:#6b7a74;">Monthly SIP needed</div><div style="font-size:18px;font-weight:700;color:'+(canAfford?'#1D9E75':'#d97706')+';">'+fmtoFmtPlain(sipNeeded)+'/mo</div></div>'
        + '</div><div style="display:flex;justify-content:space-between;font-size:12px;color:#6b7a74;padding-top:.6rem;border-top:1px solid #e2e8e5;"><span>Projected Corpus</span><span style="font-weight:700;color:#1a1f1c;">'+fmtoFmt(fv)+'</span></div>'
        + (canAfford?'':'<div style="margin-top:.6rem;font-size:11px;color:#d97706;background:#fffbeb;padding:6px 10px;border-radius:8px;">⚠ May exceed current savings capacity. Review expenses to free up more funds.</div>')
        + '</div>';
    }).join('');
  }

  try{ fmtoAdvanced(); }catch(e){ if(window.console)console.error(e); }

  // WhatsApp CTA
  var msg = encodeURIComponent('Hi Nikhil! I completed the Family Money Management Tool. Name: '+name+', Income: '+fmtoFmtPlain(income)+', Savings Rate: '+savRate.toFixed(1)+'%. Would love to discuss my financial plan!');
  document.getElementById('fmto-wa-cta').href = 'https://wa.me/919731094521?text=' + msg;
}

function fmtoBarChart(income, fixed, variable, leakage, savings) {
  var svg = document.getElementById('fmto-bar-chart');
  var W=400,H=180,pL=10,pR=10,pT=20,pB=30,iH=H-pT-pB;
  var bars=[{label:'Income',val:income,color:'#1D9E75'},{label:'Fixed',val:fixed,color:'#3b82f6'},{label:'Variable',val:variable,color:'#8b5cf6'},{label:'Leakage',val:leakage,color:'#ef4444'},{label:'Savings',val:Math.max(0,savings),color:'#f59e0b'}];
  var maxV=Math.max.apply(null,bars.map(function(b){return b.val;}))*1.15||1;
  var bW=(W-pL-pR)/bars.length, bPad=bW*0.2, out='';
  bars.forEach(function(b,i){
    var x=pL+i*bW, h=(b.val/maxV)*iH, y=pT+iH-h;
    out+='<rect x="'+(x+bPad/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bW-bPad).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="4" fill="'+b.color+'" opacity=".85"/>';
    var lbl=b.val>=100000?(b.val/100000).toFixed(1)+'L':b.val>=1000?(b.val/1000).toFixed(0)+'K':Math.round(b.val).toString();
    out+='<text x="'+(x+bW/2).toFixed(1)+'" y="'+(y-4).toFixed(1)+'" text-anchor="middle" fill="#4a5568" font-size="9" font-family="DM Sans,sans-serif" font-weight="600">'+lbl+'</text>';
    out+='<text x="'+(x+bW/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" fill="#6b7a74" font-size="9" font-family="DM Sans,sans-serif">'+b.label+'</text>';
  });
  svg.innerHTML = out;
}

function fmtoPieChart(fixed, variable, leakage) {
  var svg=document.getElementById('fmto-pie-chart');
  var total=fixed+variable+leakage||1;
  var segs=[{label:'Fixed',val:fixed,color:'#3b82f6'},{label:'Variable',val:variable,color:'#8b5cf6'},{label:'Leakage',val:leakage,color:'#ef4444'}].filter(function(s){return s.val>0;});
  var cx=100,cy=100,r=75,ir=40,startA=-Math.PI/2,out='';
  segs.forEach(function(seg){
    var angle=(seg.val/total)*2*Math.PI, endA=startA+angle;
    var x1=cx+r*Math.cos(startA),y1=cy+r*Math.sin(startA),x2=cx+r*Math.cos(endA),y2=cy+r*Math.sin(endA);
    var ix1=cx+ir*Math.cos(startA),iy1=cy+ir*Math.sin(startA),ix2=cx+ir*Math.cos(endA),iy2=cy+ir*Math.sin(endA);
    var lg=angle>Math.PI?1:0;
    out+='<path d="M '+ix1.toFixed(1)+' '+iy1.toFixed(1)+' L '+x1.toFixed(1)+' '+y1.toFixed(1)+' A '+r+' '+r+' 0 '+lg+' 1 '+x2.toFixed(1)+' '+y2.toFixed(1)+' L '+ix2.toFixed(1)+' '+iy2.toFixed(1)+' A '+ir+' '+ir+' 0 '+lg+' 0 '+ix1.toFixed(1)+' '+iy1.toFixed(1)+' Z" fill="'+seg.color+'" opacity=".9"/>';
    startA=endA;
  });
  svg.innerHTML=out;
  document.getElementById('fmto-pie-legend').innerHTML=segs.map(function(s){
    return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;"><div style="width:10px;height:10px;border-radius:3px;background:'+s.color+';flex-shrink:0;"></div><span style="font-size:12px;flex:1;">'+s.label+'</span><span style="font-size:13px;font-weight:600;">'+((s.val/total)*100).toFixed(0)+'%</span></div>';
  }).join('');
}

function fmtoSIPChart(curSIP, savings, age) {
  var svg=document.getElementById('fmto-sip-chart');
  var W=400,H=160,pL=52,pR=10,pT=12,pB=28,iW=W-pL-pR,iH=H-pT-pB;
  var rec=Math.max(savings*0.3,2000), years=Math.max(10,60-age);
  var pts1=[],pts2=[],pts3=[];
  for(var y=0;y<=years;y++){pts1.push(fmtoSipFV(curSIP,y,12));pts2.push(fmtoSipFV(rec,y,12));pts3.push(fmtoSipFV(rec,y,10));}
  var maxV=Math.max.apply(null,pts2)*1.1||1;
  function xp(i){return pL+(i/years)*iW;}
  function yp(v){return pT+iH-Math.min(1,v/maxV)*iH;}
  function mkPath(pts,color,dash){var d=pts.map(function(v,i){return(i===0?'M':'L')+xp(i).toFixed(1)+' '+yp(v).toFixed(1);}).join('');return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2" '+(dash?'stroke-dasharray="5 3"':'')+'/>';}
  var yLbls='';
  [0,.25,.5,.75,1].forEach(function(f){var v=maxV*f,y=yp(v).toFixed(1);var lbl=v>=10000000?(v/10000000).toFixed(1)+'Cr':v>=100000?(v/100000).toFixed(1)+'L':v>=1000?(v/1000).toFixed(0)+'K':'0';yLbls+='<text x="'+(pL-4)+'" y="'+(parseFloat(y)+4)+'" text-anchor="end" fill="#9ca3af" font-size="9" font-family="DM Sans,sans-serif">'+lbl+'</text><line x1="'+pL+'" y1="'+y+'" x2="'+(W-pR)+'" y2="'+y+'" stroke="rgba(0,0,0,.05)" stroke-width="1"/>';});
  var xLbls='';
  [0,Math.floor(years/2),years].forEach(function(yr){xLbls+='<text x="'+xp(yr).toFixed(1)+'" y="'+(H-4)+'" text-anchor="middle" fill="#9ca3af" font-size="9" font-family="DM Sans,sans-serif">Yr '+yr+'</text>';});
  svg.innerHTML=yLbls+xLbls+(curSIP>0?mkPath(pts1,'#94a3b8',true):'')+mkPath(pts3,'#f59e0b',false)+mkPath(pts2,'#1D9E75',false);
  var hs=[];if(curSIP>0)hs.push({name:'Current SIP',color:'#94a3b8',pts:pts1});hs.push({name:'Recommended @10%',color:'#f59e0b',pts:pts3},{name:'Recommended @12%',color:'#1D9E75',pts:pts2});
  fmtoHoverReg(svg,{series:hs,n:years+1,xl:function(i){return 'Year '+i},pL:pL,iW:iW,W:W,pR:pR,pT:pT,iH:iH,yp:yp});
  document.getElementById('fmto-sip-chart-legend').innerHTML=
    (curSIP>0?'<div style="display:flex;align-items:center;gap:5px;font-size:11px;"><div style="width:20px;height:2px;background:#94a3b8;border-top:2px dashed #94a3b8;"></div> Current SIP ('+fmtoFmtPlain(curSIP)+'/mo)</div>':'')+
    '<div style="display:flex;align-items:center;gap:5px;font-size:11px;"><div style="width:20px;height:2px;background:#f59e0b;"></div> Recommended @10% ('+fmtoFmtPlain(rec)+'/mo)</div>'+
    '<div style="display:flex;align-items:center;gap:5px;font-size:11px;"><div style="width:20px;height:2px;background:#1D9E75;"></div> Recommended @12% ('+fmtoFmtPlain(rec)+'/mo)</div>';
}

function fmtoBuildSIPRecs(savings, age, goals, curSIP) {
  var canInvest=Math.max(0,savings-(curSIP||0));
  var recs=[
    {goal:'Emergency Fund',sip:Math.min(Math.max(2000,savings*0.1),canInvest*0.2),years:2,rate:7,desc:'Liquid fund — 3–6 months of expenses as safety net'},
    {goal:'Retirement Corpus',sip:Math.min(Math.max(3000,savings*0.3),canInvest*0.5),years:Math.max(5,60-age),rate:12,desc:'Flexi cap + index fund blend for long-term wealth'},
  ];
  goals.slice(0,2).forEach(function(g){
    var yrs=g.goal==='Education'?Math.max(3,18-(g.age||5)):g.goal==='Marriage'?Math.max(3,25-(g.age||20)):g.goal==='Home'?7:5;
    recs.push({goal:g.member+' — '+g.goal,sip:Math.min(Math.max(1000,savings*0.1),canInvest*0.2),years:yrs,rate:12,desc:'Goal-based SIP in balanced or large cap fund'});
  });
  return recs.map(function(r){
    var fv=fmtoSipFV(r.sip,r.years,r.rate);
    return '<div class="fmto-sip-rec"><div class="fmto-sip-rec-hdr"><div class="fmto-sip-rec-goal">'+r.goal+'</div><div class="fmto-sip-rec-badge">'+r.rate+'% p.a.</div></div>'
      +'<div class="fmto-sip-rec-amt">'+fmtoFmtPlain(r.sip)+' <span style="font-size:14px;color:#6b7a74;font-family:\'DM Sans\',sans-serif;font-weight:400;">/month for '+r.years+' yrs</span></div>'
      +'<div class="fmto-sip-rec-desc">'+r.desc+'</div>'
      +'<div class="fmto-sip-rec-result"><div class="fmto-sip-rec-lbl">Projected Value</div><div class="fmto-sip-rec-val">'+fmtoFmt(fv)+'</div></div></div>';
  }).join('');
}

/* ════════ FAMILY TOOL — ADVANCED REPORT (plain-language) ════════ */
var FMTO_RATE = 12, FMTO_X = null, FMTO_GC = {};
function fmtoEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmtoClamp(v,a,b){return Math.max(a,Math.min(b,v));}
function fmtoStatus(sc){return sc>=75?{c:'#1D9E75',t:'Strong'}:sc>=45?{c:'#d97706',t:'Fair'}:{c:'#e53e3e',t:'Needs work'};}
/* future value of a monthly SIP with optional yearly step-up (%) */
function fmtoSipStep(monthly,years,rate,step){
  var mr=rate/100/12,v=0,m=monthly,k;
  for(k=0;k<years*12;k++){ if(k>0&&k%12===0)m*=1+(step||0)/100; v=(v+m)*(1+mr); }
  return v;
}
/* monthly SIP needed to reach target in years */
function fmtoSipFor(target,years,rate){
  var f=fmtoSipFV(1,years,rate); return f>0?target/f:0;
}
function fmtoCtx(){
  var X={};
  X.income=fmtoVal('fmto-income'); X.age=fmtoVal('fmto-age')||30; X.ageGiven=fmtoVal('fmto-age')>0;
  X.name=fmtoSval('fmto-name')||'Friend';
  X.rent=fmtoVal('fmto-e-rent'); X.school=fmtoVal('fmto-e-school'); X.vemi=fmtoVal('fmto-e-vemi'); X.ins=fmtoVal('fmto-e-ins'); X.ofix=fmtoVal('fmto-e-other-fixed');
  X.groc=fmtoVal('fmto-e-grocery'); X.trans=fmtoVal('fmto-e-transport'); X.util=fmtoVal('fmto-e-utilities'); X.med=fmtoVal('fmto-e-medical'); X.shop=fmtoVal('fmto-e-shopping');
  X.leak=fmtoGetLeakage(); X.exp=fmtoGetExpTotal();
  X.needs=X.rent+X.school+X.vemi+X.ins+X.ofix+X.groc+X.trans+X.util+X.med;
  X.wants=X.shop+X.leak;
  X.sav=X.income-X.exp; X.savRate=X.income>0?X.sav/X.income*100:0;
  X.sip=fmtoVal('fmto-inv-sip'); X.lump=fmtoVal('fmto-inv-lump'); X.ppf=fmtoVal('fmto-inv-ppf');
  X.emerg=fmtoVal('fmto-inv-emerg'); X.loans=fmtoVal('fmto-inv-loans');
  X.retAge=fmtoVal('fmto-ret-age')||60; if(X.retAge<=X.age)X.retAge=Math.max(X.age+5,60);
  X.hasTerm=fmtoSval('fmto-inv-term')==='yes'; X.hasHealth=fmtoSval('fmto-inv-health')==='yes';
  X.termAmt=X.hasTerm?fmtoVal('fmto-inv-term-amt'):0; X.healthAmt=X.hasHealth?fmtoVal('fmto-inv-health-amt'):0;
  X.members=fmtoMembers.length; X.hasParent=false;
  fmtoMembers.forEach(function(m){var r=document.getElementById(m.id+'-rel');if(r&&r.value==='Parent')X.hasParent=true;});
  X.family=1+X.members;
  X.debtLoad=X.income>0?(X.vemi+X.ofix)/X.income*100:0;
  X.termNeed=X.income*12*10+X.loans;
  X.healthNeed=X.hasParent?2000000:X.family>=4?1500000:X.family>=2?1000000:500000;
  X.emergMonths=X.exp>0?X.emerg/X.exp:0; X.emergTarget=X.exp*6;
  var p={};
  p.save=fmtoClamp(X.savRate/20*100,0,100);
  p.safe=fmtoClamp(X.emergMonths/6*100,0,100);
  var ts=X.hasTerm?fmtoClamp(X.termAmt/Math.max(1,X.termNeed)*100,0,100):0, hs=X.hasHealth?fmtoClamp(X.healthAmt/X.healthNeed*100,0,100):0;
  p.prot=ts*0.6+hs*0.4; p.termS=ts; p.healthS=hs;
  p.debt=X.debtLoad<=15?100:fmtoClamp((40-X.debtLoad)/25*100,0,100);
  p.inv=X.income>0?fmtoClamp(X.sip/X.income/0.15*100,0,100):0;
  X.p=p; X.score=Math.round(p.save*.25+p.safe*.20+p.prot*.25+p.debt*.15+p.inv*.15);
  return X;
}
function fmtoRetire(X,rate){
  var yrs=Math.max(1,X.retAge-X.age), infl=6, postR=8, n=Math.max(20,90-X.retAge);
  var todayNeed=Math.max(X.exp-X.school-X.vemi-X.ofix, X.exp*0.5);
  var annualAtRet=todayNeed*12*Math.pow(1+infl/100,yrs);
  var g=infl/100,r=postR/100;
  var corpus=annualAtRet*(1-Math.pow((1+g)/(1+r),n))/(r-g);
  var have=X.lump*Math.pow(1+rate/100,yrs)+X.ppf*Math.pow(1.075,yrs)+fmtoSipFV(X.sip,yrs,rate);
  var gap=Math.max(0,corpus-have), extra=fmtoSipFor(gap,yrs,rate);
  return {yrs:yrs,n:n,todayNeed:todayNeed,annualAtRet:annualAtRet,corpus:corpus,have:have,gap:gap,extra:extra,pct:corpus>0?fmtoClamp(have/corpus*100,0,100):0};
}
var FMTO_GOAL_DEF={Education:{cost:2500000,infl:10,label:'Higher education'},Marriage:{cost:1500000,infl:7,label:'Marriage'},Home:{cost:2000000,infl:7,label:'Home down payment'},Travel:{cost:500000,infl:6,label:'Big trip'},Business:{cost:1000000,infl:6,label:'Business start-up'}};
function fmtoGoalYears(g){return g.goal==='Education'?Math.max(2,18-(g.age||5)):g.goal==='Marriage'?Math.max(2,26-(g.age||20)):g.goal==='Home'?7:5;}
function fmtoCard(title,icon,body){return '<div class="fmto-card"><div class="fmto-card-title"><div class="fmto-card-title-icon">'+icon+'</div> '+title+'</div>'+body+'</div>';}
function fmtoPlain(t){return '<div class="fmto-plain">'+t+'</div>';}
function fmtoBar(label,val,color,note){return '<div class="fmto-meter-wrap"><div class="fmto-meter-lbl"><span>'+label+'</span><span style="color:'+color+'">'+note+'</span></div><div class="fmto-meter-track"><div class="fmto-meter-fill" style="width:'+fmtoClamp(val,0,100).toFixed(0)+'%;background:'+color+'"></div></div></div>';}

function fmtoScoreHtml(X){
  var s=X.score, st=s>=80?['Excellent','#1D9E75']:s>=60?['Good','#65a30d']:s>=40?['Needs attention','#d97706']:['Critical','#e53e3e'];
  var R=54,C=2*Math.PI*R,off=C*(1-s/100);
  var gauge='<svg viewBox="0 0 140 140" style="width:150px;height:150px;flex-shrink:0;"><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="#e8eeeb" stroke-width="13"/><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+st[1]+'" stroke-width="13" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 70 70)"/><text x="70" y="68" text-anchor="middle" font-size="34" font-weight="700" fill="#1a1f1c" font-family="DM Serif Display,serif">'+s+'</text><text x="70" y="88" text-anchor="middle" font-size="11" fill="#6b7a74" font-family="DM Sans,sans-serif">out of 100</text></svg>';
  var P=[['Saving habit',X.p.save,fmtoClamp(X.savRate,-99,99).toFixed(0)+'% of income saved'],['Emergency fund',X.p.safe,X.emergMonths.toFixed(1)+' of 6 months'],['Insurance cover',X.p.prot,(X.hasTerm?'Term ✓':'No term')+' · '+(X.hasHealth?'Health ✓':'No health')],['Loan burden',X.p.debt,X.debtLoad.toFixed(0)+'% of income on EMIs'],['Investing',X.p.inv,'SIP is '+(X.income>0?(X.sip/X.income*100).toFixed(0):0)+'% of income']];
  var bars=P.map(function(q){var t=fmtoStatus(q[1]);return fmtoBar(q[0],q[1],t.c,t.t+' · '+q[2]);}).join('');
  return '<div class="fmto-card fmto-score"><div class="fmto-card-title"><div class="fmto-card-title-icon">❤️</div> Family Financial Health Score</div>'
   +'<div style="display:flex;gap:1.25rem;align-items:center;flex-wrap:wrap;">'+gauge+'<div style="flex:1;min-width:200px;"><div style="font-family:\'DM Serif Display\',serif;font-size:22px;color:'+st[1]+';">'+st[0]+'</div>'
   +'<div style="font-size:13px;color:#4a5568;line-height:1.6;margin-top:4px;">'+(s>=80?'Your family finances are in very good shape. Keep going and review once a year.':s>=60?'A solid base. A few fixes below will make it much stronger.':s>=40?'Some important gaps. The actions below are the quickest wins.':'There are urgent gaps. Start with action #1 below — it matters most.')+'</div></div></div>'
   +'<div style="margin-top:1rem;">'+bars+'</div><div class="fmto-fine">Score = saving 25% · emergency fund 20% · insurance 25% · loan burden 15% · investing 15%. A guide, not a credit score.</div></div>';
}
function fmtoActions(X){
  var A=[],e=X.p;
  if(X.income<=0)return [];
  if(!X.hasTerm||X.termAmt<X.termNeed)A.push({w:(100-e.prot)*.25+(X.hasTerm?0:10),icon:'🛡️',t:X.hasTerm?'Increase your term cover':'Get a term life plan',d:'Your family would need about '+fmtoFmt(X.termNeed)+' of cover (10× yearly income plus loans). '+(X.hasTerm?'You have '+fmtoFmt(X.termAmt)+'.':'You have none.')+' Term plans are the cheapest way to protect dependants.'});
  if(!X.hasHealth||X.healthAmt<X.healthNeed)A.push({w:(100-e.prot)*.2+(X.hasHealth?0:10),icon:'🏥',t:X.hasHealth?'Raise your health cover':'Get a family health policy',d:'For a family like yours, '+fmtoFmt(X.healthNeed)+' floater cover is a sensible target'+(X.hasHealth?' (you have '+fmtoFmt(X.healthAmt)+')':'')+'. One hospital stay can erase years of savings.'});
  if(X.emergMonths<6){var gap=X.emergTarget-X.emerg;A.push({w:(100-e.safe)*.20,icon:'🧯',t:'Build your emergency fund',d:'Keep 6 months of expenses ('+fmtoFmt(X.emergTarget)+') in a liquid fund or savings account. You are '+fmtoFmt(gap)+' short — saving '+fmtoFmt(gap/12)+'/month gets you there in a year.'});}
  if(X.savRate<20){var need=X.income*.2-X.sav;A.push({w:(100-e.save)*.25,icon:'💧',t:'Save a little more each month',d:'Aim to save 20% of income. You need about '+fmtoFmt(Math.max(0,need))+' more per month.'+(X.leak>0?' Cutting your "leakage" spending ('+fmtoFmt(X.leak)+') by half would free '+fmtoFmt(X.leak/2)+'.':'')});}
  if(X.debtLoad>25)A.push({w:(100-e.debt)*.15,icon:'🏦',t:'Reduce loan burden',d:'EMIs take '+X.debtLoad.toFixed(0)+'% of your income (healthy is under 25%). Prepaying the costliest loan first frees cash for investing.'});
  if(e.inv<75){var target=Math.max(X.sip,Math.min(X.income*.15,Math.max(0,X.sav)));if(target>X.sip)A.push({w:(100-e.inv)*.15,icon:'📈',t:X.sip>0?'Step up your SIP':'Start a monthly SIP',d:'Moving to about '+fmtoFmt(target)+'/month ('+(target/X.income*100).toFixed(0)+'% of income) builds long-term wealth. Increase it 10% every year.'});}
  A.sort(function(a,b){return b.w-a.w;});
  return A;
}
function fmtoActionsHtml(X){
  var A=fmtoActions(X).slice(0,3);
  if(!A.length)return fmtoCard('Your top priorities','🎯',fmtoPlain('No urgent gaps found. Review your plan every year and increase your SIP when income rises.'));
  return '<div class="fmto-sec-title">🎯 Do these first</div>'+A.map(function(a,i){return '<div class="fmto-action"><div class="fmto-action-n">'+(i+1)+'</div><div><div class="fmto-ins-title">'+a.icon+' '+a.t+'</div><div class="fmto-ins-text">'+a.d+'</div></div></div>';}).join('');
}
function fmtoBudgetHtml(X){
  if(X.income<=0)return '';
  var np=X.needs/X.income*100,wp=X.wants/X.income*100,sp=Math.max(0,X.sav)/X.income*100;
  var rows=[['Needs','rent, bills, food, EMIs',np,50,'#3b82f6'],['Wants','shopping, dining, OTT',wp,30,'#ef4444'],['Savings','what is left',sp,20,'#1D9E75']];
  var body=rows.map(function(r){var over=r[0]==='Savings'?r[2]<r[3]:r[2]>r[3];var col=over?'#e53e3e':'#1D9E75';
    return '<div class="fmto-meter-wrap"><div class="fmto-meter-lbl"><span><b>'+r[0]+'</b> <span style="color:#8a9490;font-weight:400;font-size:11px;">'+r[1]+'</span></span><span style="color:'+col+'">'+r[2].toFixed(0)+'% <span style="font-weight:400;color:#6b7a74;">(target '+(r[0]==='Savings'?'≥':'≤')+r[3]+'%)</span></span></div><div class="fmto-meter-track" style="position:relative;"><div class="fmto-meter-fill" style="width:'+fmtoClamp(r[2],0,100)+'%;background:'+r[4]+'"></div><div style="position:absolute;top:-2px;bottom:-2px;left:'+r[3]+'%;width:2px;background:#1a1f1c;opacity:.55;"></div></div></div>';}).join('');
  var msg=np>50?'Your essentials take '+np.toFixed(0)+'% of income — higher than the 50% guide. Look at rent/EMIs and school costs first.':wp>30?'Wants are '+wp.toFixed(0)+'% — above the 30% guide. This is the easiest place to find extra savings.':sp<20?'Savings are below 20%. Trim wants a little and move the money to SIP.':'Your split is close to the 50/30/20 rule. Nicely balanced.';
  return fmtoCard('Where your money goes — 50/30/20 check','⚖️',body+fmtoPlain(msg)+'<div class="fmto-fine">Black line = the guideline. Needs/wants split is approximate: shopping and the four leakage items are counted as wants.</div>');
}
function fmtoEmergHtml(X){
  if(X.exp<=0)return '';
  var m=X.emergMonths,col=m>=6?'#1D9E75':m>=3?'#d97706':'#e53e3e',gap=Math.max(0,X.emergTarget-X.emerg);
  return fmtoCard('Emergency fund','🧯','<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:8px;"><div><div class="fmto-big" style="color:'+col+'">'+m.toFixed(1)+' months</div><div class="fmto-fine" style="margin:0;">of expenses covered today</div></div><div style="text-align:right;"><div class="fmto-fine" style="margin:0;">Target (6 months)</div><div style="font-weight:700;">'+fmtoFmt(X.emergTarget)+'</div></div></div>'
   +'<div class="fmto-meter-track" style="margin:.8rem 0;"><div class="fmto-meter-fill" style="width:'+fmtoClamp(m/6*100,0,100)+'%;background:'+col+'"></div></div>'
   +fmtoPlain(gap>0?'You are '+fmtoFmt(gap)+' short. Putting aside <b>'+fmtoFmt(gap/12)+'/month</b> fills it in 12 months. Keep it in a liquid fund or savings account — not in equity.':'You have a full 6-month safety net. Well done — keep it separate from your investments.'));
}
function fmtoInsHtml(X){
  var tGap=Math.max(0,X.termNeed-X.termAmt),hGap=Math.max(0,X.healthNeed-X.healthAmt);
  function row(l,have,need,ok){return '<div class="fmto-cmp"><div><div class="fmto-fine" style="margin:0">'+l+'</div></div><div>'+fmtoFmt(have)+'</div><div>'+fmtoFmt(need)+'</div><div style="font-weight:700;color:'+(ok?'#1D9E75':'#e53e3e')+'">'+(ok?'✓ Covered':'Gap '+fmtoFmt(need-have))+'</div></div>';}
  return fmtoCard('Insurance — what you have vs what you need','🛡️','<div class="fmto-cmp fmto-cmp-h"><div></div><div>You have</div><div>Suggested</div><div></div></div>'
   +row('Term life',X.termAmt,X.termNeed,tGap===0)+row('Health (family)',X.healthAmt,X.healthNeed,hGap===0)
   +fmtoPlain('Suggested term cover = 10× yearly income'+(X.loans>0?' + your loans ('+fmtoFmt(X.loans)+')':'')+'. Suggested health cover depends on family size'+(X.hasParent?' and includes parents':'')+'.')
   +'<div class="fmto-fine">Rule-of-thumb figures for guidance. Exact needs depend on dependants, existing assets and policy terms — ask Nikhil to review.</div>');
}
function fmtoRetireHtml(X){
  var R=fmtoRetire(X,FMTO_RATE),ok=R.gap<=0;
  var chips=[10,12,14].map(function(r){return '<button type="button" class="fmto-gc'+(FMTO_RATE===r?' sel':'')+'" onclick="fmtoSetRate('+r+')">'+r+'%</button>';}).join('');
  return fmtoCard('Retirement plan','🌴',
   '<div class="fmto-fine" style="margin:0 0 .6rem;">Retire at '+X.retAge+' (in '+R.yrs+' years). Assumes 6% inflation, and the corpus lasting till age 90.'+(X.ageGiven?'':' <b>Age not entered — assuming 30.</b>')+'</div>'
   +'<div style="display:flex;gap:6px;align-items:center;margin-bottom:.8rem;flex-wrap:wrap;"><span class="fmto-fine" style="margin:0;">Expected return:</span>'+chips+'</div>'
   +'<div class="fmto-grid3"><div class="fmto-mini"><div>Monthly need today</div><b>'+fmtoFmt(R.todayNeed)+'</b></div><div class="fmto-mini"><div>Same lifestyle at '+X.retAge+'</div><b>'+fmtoFmt(R.annualAtRet/12)+'/mo</b></div><div class="fmto-mini"><div>Corpus needed</div><b>'+fmtoFmt(R.corpus)+'</b></div></div>'
   +'<div style="margin:1rem 0 .3rem;display:flex;justify-content:space-between;font-size:12px;"><span>You are on track for <b>'+fmtoFmt(R.have)+'</b></span><span style="font-weight:700;color:'+(ok?'#1D9E75':R.pct>=50?'#d97706':'#e53e3e')+'">'+R.pct.toFixed(0)+'%</span></div><div class="fmto-meter-track"><div class="fmto-meter-fill" style="width:'+R.pct.toFixed(0)+'%;background:'+(ok?'#1D9E75':R.pct>=50?'#d97706':'#e53e3e')+'"></div></div>'
   +fmtoPlain(ok?'Your current investments are enough for the lifestyle you described. Keep investing and review yearly.':'To close the gap of <b>'+fmtoFmt(R.gap)+'</b>, add about <b>'+fmtoFmt(R.extra)+'/month</b> to your SIP (a flat amount from today). Starting later makes this number grow quickly.')
   +'<div class="fmto-fine">Counts your current SIP, lump-sum funds and PPF/EPF/FD. Projection only; actual returns vary.</div>');
}
function fmtoGoalsHtml(X){
  var goals=fmtoGetAllGoals().filter(function(g){return g.goal!=='Retirement';});
  if(!goals.length)return '';
  var free=Math.max(0,X.sav-X.sip);
  var tot=0;
  var cards=goals.map(function(g,i){
    var d=FMTO_GOAL_DEF[g.goal]||FMTO_GOAL_DEF.Travel, yrs=fmtoGoalYears(g);
    var cost=FMTO_GC[i]!=null?FMTO_GC[i]:d.cost, fut=cost*Math.pow(1+d.infl/100,yrs), sip=fmtoSipFor(fut,yrs,FMTO_RATE); tot+=sip;
    return '<div class="fmto-goalc" id="fmto-goal-'+i+'"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;"><div><div class="fmto-fine" style="margin:0;text-transform:uppercase;letter-spacing:.05em;font-weight:700;">'+fmtoEsc(g.member)+' · '+d.label+'</div><div style="font-family:\'DM Serif Display\',serif;font-size:16px;">In about '+yrs+' years</div></div>'
     +'<div style="text-align:right;"><div class="fmto-fine" style="margin:0;">SIP needed</div><div class="fmto-big" style="font-size:20px;" data-sip>'+fmtoFmtPlain(sip)+'/mo</div></div></div>'
     +'<div class="fmto-row" style="margin:.7rem 0 .2rem;"><div class="fmto-field"><label>Cost today (₹) — edit</label><div class="fmto-pfx"><span>₹</span><input type="number" value="'+Math.round(cost)+'" min="0" step="50000" oninput="fmtoGoalCost('+i+',this.value)"></div></div>'
     +'<div class="fmto-field"><label>Cost in '+yrs+' years ('+d.infl+'% inflation)</label><div class="fmto-mini" style="padding:10px 12px;"><b data-fut>'+fmtoFmt(fut)+'</b></div></div></div></div>';
  }).join('');
  return '<div class="fmto-sec-title" style="margin-top:1rem;">🎯 Your family goals — what each really needs</div>'+cards
   +'<div class="fmto-card" id="fmto-goal-total" style="background:#f7faf9;">'+fmtoGoalTotalHtml(tot,free)+'</div>';
}
function fmtoGoalTotalHtml(tot,free){
  var ok=tot<=free;
  return '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"><div><div class="fmto-fine" style="margin:0;">All goals together</div><div class="fmto-big">'+fmtoFmtPlain(tot)+'/mo</div></div><div style="text-align:right;"><div class="fmto-fine" style="margin:0;">Free to invest now</div><div style="font-weight:700;">'+fmtoFmtPlain(free)+'/mo</div></div></div>'
   +fmtoPlain(ok?'Your free savings can fund every goal. Start these SIPs and set a reminder to raise them yearly.':'Goals need more than you currently free up. Consider a step-up SIP, a longer timeline, or trimming the goal cost above.');
}
function fmtoGoalCost(i,v){
  FMTO_GC[i]=Math.max(0,parseFloat(v)||0);
  var X=FMTO_X,goals=fmtoGetAllGoals().filter(function(g){return g.goal!=='Retirement';}),tot=0;
  goals.forEach(function(g,k){var d=FMTO_GOAL_DEF[g.goal]||FMTO_GOAL_DEF.Travel,yrs=fmtoGoalYears(g),c=FMTO_GC[k]!=null?FMTO_GC[k]:d.cost,fut=c*Math.pow(1+d.infl/100,yrs),s=fmtoSipFor(fut,yrs,FMTO_RATE);tot+=s;
    var el=document.getElementById('fmto-goal-'+k);if(el){el.querySelector('[data-sip]').textContent=fmtoFmtPlain(s)+'/mo';el.querySelector('[data-fut]').textContent=fmtoFmt(fut);}});
  var t=document.getElementById('fmto-goal-total');if(t)t.innerHTML=fmtoGoalTotalHtml(tot,Math.max(0,X.sav-X.sip));
}
function fmtoWhatIfHtml(X){
  var maxX=Math.max(5000,Math.round(Math.max(0,X.sav-X.sip)/500)*500);
  var def=Math.min(2000,maxX);
  return fmtoCard('What if I invest more?','🧪','<div class="fmto-fine" style="margin:0 0 .8rem;">Move the sliders and watch your future wealth change.</div>'
   +'<div class="fmto-slide"><label>Extra SIP per month: <b id="fmto-w-x-v">₹'+def+'</b></label><input type="range" id="fmto-w-x" min="0" max="'+maxX+'" step="500" value="'+def+'" oninput="fmtoWhatIf()"></div>'
   +'<div class="fmto-slide"><label>Increase SIP every year by: <b id="fmto-w-s-v">10%</b></label><input type="range" id="fmto-w-s" min="0" max="20" step="1" value="10" oninput="fmtoWhatIf()"></div>'
   +'<div class="fmto-slide"><label>For how many years: <b id="fmto-w-y-v">20</b></label><input type="range" id="fmto-w-y" min="5" max="35" step="1" value="20" oninput="fmtoWhatIf()"></div>'
   +'<svg id="fmto-w-chart" viewBox="0 0 400 170" style="width:100%;display:block;margin-top:.5rem;"></svg><div id="fmto-w-out"></div>');
}
function fmtoWhatIf(){
  var X=FMTO_X; if(!X||!document.getElementById('fmto-w-x'))return;
  var ex=+document.getElementById('fmto-w-x').value, st=+document.getElementById('fmto-w-s').value, yrs=+document.getElementById('fmto-w-y').value;
  document.getElementById('fmto-w-x-v').textContent='₹'+ex.toLocaleString('en-IN');document.getElementById('fmto-w-s-v').textContent=st+'%';document.getElementById('fmto-w-y-v').textContent=yrs;
  var A=[],B=[],C=[],y;
  for(y=0;y<=yrs;y++){A.push(fmtoSipFV(X.sip,y,FMTO_RATE));B.push(fmtoSipFV(X.sip+ex,y,FMTO_RATE));C.push(fmtoSipStep(X.sip+ex,y,FMTO_RATE,st));}
  var svg=document.getElementById('fmto-w-chart'),W=400,H=170,pL=48,pR=8,pT=10,pB=24,iW=W-pL-pR,iH=H-pT-pB,mx=Math.max(C[yrs],B[yrs],A[yrs],1)*1.08;
  var xp=function(i){return pL+i/yrs*iW;},yp=function(v){return pT+iH-v/mx*iH;};
  var path=function(P,c,d){return '<path d="'+P.map(function(v,i){return (i?'L':'M')+xp(i).toFixed(1)+' '+yp(v).toFixed(1);}).join('')+'" fill="none" stroke="'+c+'" stroke-width="2.2" '+(d?'stroke-dasharray="5 3"':'')+'/>';};
  var g='';[0,.25,.5,.75,1].forEach(function(f){var v=mx*f;g+='<line x1="'+pL+'" x2="'+(W-pR)+'" y1="'+yp(v).toFixed(1)+'" y2="'+yp(v).toFixed(1)+'" stroke="#e8eeeb"/><text x="'+(pL-4)+'" y="'+(yp(v)+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#9ca3af">'+(v>=1e7?(v/1e7).toFixed(1)+'Cr':v>=1e5?(v/1e5).toFixed(0)+'L':v>=1e3?(v/1e3).toFixed(0)+'K':'0')+'</text>';});
  [0,Math.round(yrs/2),yrs].forEach(function(t){g+='<text x="'+xp(t).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="9" fill="#9ca3af">Yr '+t+'</text>';});
  svg.innerHTML=g+(X.sip>0?path(A,'#94a3b8',true):'')+path(B,'#3b82f6')+path(C,'#1D9E75');
  var hs=[];if(X.sip>0)hs.push({name:'Current SIP only',color:'#94a3b8',pts:A});hs.push({name:'With extra SIP',color:'#3b82f6',pts:B},{name:'With yearly step-up',color:'#1D9E75',pts:C});
  fmtoHoverReg(svg,{series:hs,n:yrs+1,xl:function(i){return 'Year '+i},pL:pL,iW:iW,W:W,pR:pR,pT:pT,iH:iH,yp:yp});
  var leg=function(c,t,v,d){return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f0;font-size:12.5px;"><span style="width:18px;height:0;border-top:3px '+(d?'dashed':'solid')+' '+c+';"></span><span style="flex:1;">'+t+'</span><b>'+fmtoFmt(v)+'</b></div>';};
  document.getElementById('fmto-w-out').innerHTML=(X.sip>0?leg('#94a3b8','Current SIP only ('+fmtoFmtPlain(X.sip)+'/mo)',A[yrs],true):'')+leg('#3b82f6','With extra '+fmtoFmtPlain(ex)+'/mo',B[yrs])+leg('#1D9E75','…and +'+st+'% step-up each year',C[yrs])
   +fmtoPlain('Step-up SIP adds <b>'+fmtoFmt(C[yrs]-B[yrs])+'</b> over a flat SIP in '+yrs+' years — just by raising it with your salary. Assumes '+FMTO_RATE+'% p.a.; returns are not guaranteed.');
}
function fmtoNetHtml(X){
  var assets=X.lump+X.ppf+X.emerg;
  if(assets+X.loans+X.sip<=0)return '';
  var net=assets-X.loans;
  return fmtoCard('Your money snapshot','🧾','<div class="fmto-grid3"><div class="fmto-mini"><div>Savings &amp; investments</div><b style="color:#1D9E75">'+fmtoFmt(assets)+'</b></div><div class="fmto-mini"><div>Loans outstanding</div><b style="color:#e53e3e">'+fmtoFmt(X.loans)+'</b></div><div class="fmto-mini"><div>Net position</div><b style="color:'+(net>=0?'#1D9E75':'#e53e3e')+'">'+(net<0?'−':'')+fmtoFmt(Math.abs(net))+'</b></div></div>'
   +'<div class="fmto-fine">Includes lump-sum funds, PPF/EPF/FD and emergency savings you entered. Does not include the value built by your running SIP, property, gold or vehicles.</div>');
}
function fmtoSetRate(r){FMTO_RATE=r;fmtoRenderAdv();}
function fmtoRenderAdv(){
  var X=FMTO_X; if(!X)return;
  var top=document.getElementById('fmto-adv-top'),bot=document.getElementById('fmto-adv');
  if(X.income<=0){top.innerHTML=fmtoCard('Add your income','ℹ️',fmtoPlain('Enter your monthly household income in Step 1 to see your health score and detailed plan.'));bot.innerHTML='';return;}
  top.innerHTML=fmtoScoreHtml(X)+fmtoActionsHtml(X)+'<div id="fmto-risk-wrap">'+fmtoRiskHtml()+'</div>';
  bot.innerHTML='<div class="fmto-sec-title" style="margin-top:1rem;">🔎 Detailed plan</div>'+fmtoBudgetHtml(X)+fmtoEmergHtml(X)+fmtoInsHtml(X)+fmtoRetireHtml(X)+fmtoGoalsHtml(X)+fmtoWhatIfHtml(X)+fmtoNetHtml(X);
  fmtoWhatIf();
}
function fmtoAdvanced(){
  FMTO_X=fmtoCtx(); FMTO_GC={}; FMTO_RT=null;
  var gt=document.getElementById('fmto-goals-title'),gw=document.getElementById('fmto-goals-wrap');
  if(gt)gt.style.display='none'; if(gw)gw.innerHTML='';
  /* the new plan replaces the older generic SIP-recommendation and insurance blocks (their numbers would conflict) */
  document.querySelectorAll('#fmto-dashboard .fmto-sec-title').forEach(function(t){if(/SIP Recommendations|Insurance Check/.test(t.textContent)){t.style.display='none';}});
  var r1=document.getElementById('fmto-sip-recs'),r2=document.getElementById('fmto-ins-check');if(r1)r1.style.display='none';if(r2)r2.style.display='none';
  fmtoRenderAdv();
}
function fmtoEdit(){
  document.getElementById('fmto-dashboard').style.display='none';
  document.getElementById('fmto-progress-wrap').style.display='block';
  for(var i=1;i<=4;i++){var s=document.getElementById('fmto-step-'+i);if(s)s.style.display='';}
  if(!document.getElementById('fmto-step-'+fmtoStep))fmtoStep=4;
  fmtoGoStep(1);
}
function fmtoFileName(){
  var nm=(document.getElementById('fmto-name')&&document.getElementById('fmto-name').value.trim())||'Family';
  var d=new Date(),ds=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  return 'Financial-Health-Report-'+nm.replace(/[^A-Za-z0-9]+/g,'-')+'-'+ds;
}
function fmtoBlocks(root,out){
  Array.prototype.forEach.call(root.children,function(c){
    if(c.matches&&c.matches('.fmto-actions,.fmto-print,.fmto-ra,.fmto-rtabs,script,style'))return;
    if(c.tagName==='BUTTON')return;
    var h=c.offsetHeight;if(!h)return;
    if(h>700&&c.children.length>1)fmtoBlocks(c,out);else out.push(c);
  });
}
function fmtoPdf(btn){
  if(!(window.html2canvas&&window.jspdf&&window.jspdf.jsPDF))return false;
  var dash=document.getElementById('fmto-dashboard');if(!dash)return false;
  var label=btn?btn.textContent:'';if(btn){btn.disabled=true;btn.textContent='⏳ Preparing PDF…';}
  var blocks=[];fmtoBlocks(dash,blocks);
  var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  var PW=210,PH=297,M=8,CW=PW-2*M,y=M,first=true;
  var ign=function(e){return e.matches&&e.matches('button,.fmto-ra,.fmto-rtabs,.fmto-actions,.wa-float');};
  var idx=0;
  function place(cv){
    var mmH=cv.height*CW/cv.width,room=PH-M-y;
    if(mmH<=room){doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',M,y,CW,mmH);y+=mmH+3;return;}
    if(mmH<=PH-2*M){doc.addPage();y=M;doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',M,y,CW,mmH);y+=mmH+3;return;}
    var pxPer=cv.width/CW,sl=Math.floor((PH-2*M)*pxPer),off=0;
    while(off<cv.height){
      var hh=Math.min(sl,cv.height-off),c2=document.createElement('canvas');c2.width=cv.width;c2.height=hh;
      c2.getContext('2d').drawImage(cv,0,off,cv.width,hh,0,0,cv.width,hh);
      if(!(first&&off===0&&y===M)){doc.addPage();y=M;}
      doc.addImage(c2.toDataURL('image/jpeg',0.92),'JPEG',M,y,CW,hh/pxPer);y=M+hh/pxPer+3;off+=hh;
    }
  }
  function next(){
    if(idx>=blocks.length){
      doc.save(fmtoFileName()+'.pdf');
      if(btn){btn.disabled=false;btn.textContent=label;}
      return;
    }
    var el=blocks[idx++];
    window.html2canvas(el,{scale:1.6,backgroundColor:'#ffffff',useCORS:true,logging:false,ignoreElements:ign}).then(function(cv){
      if(cv.width&&cv.height){place(cv);first=false;}
      setTimeout(next,0);
    }).catch(function(){setTimeout(next,0);});
  }
  next();
  return true;
}
function fmtoPrint(btn){
  try{if(fmtoPdf(btn&&btn.tagName?btn:null))return;}catch(e){}
  var nm=(document.getElementById('fmto-name')&&document.getElementById('fmto-name').value.trim())||'Family';
  var old=document.title,d=new Date(),ds=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  document.title='Financial-Health-Report-'+nm.replace(/[^A-Za-z0-9]+/g,'-')+'-'+ds;
  document.body.classList.add('fmto-printing');
  var done=function(){document.body.classList.remove('fmto-printing');document.title=old;window.removeEventListener('afterprint',done);};
  window.addEventListener('afterprint',done);
  setTimeout(function(){window.print();},60);
}
function fmtoSample(){
  var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v;};
  set('fmto-name','Rahul Sharma');set('fmto-age','34');set('fmto-city','Bengaluru');set('fmto-profession','Salaried - Private');set('fmto-income','120000');
  set('fmto-e-rent','25000');set('fmto-e-school','8000');set('fmto-e-vemi','9000');set('fmto-e-ins','3000');set('fmto-e-other-fixed','0');
  set('fmto-e-grocery','14000');set('fmto-e-transport','5000');set('fmto-e-utilities','4000');set('fmto-e-medical','2000');set('fmto-e-shopping','4000');
  set('fmto-e-ott','1200');set('fmto-e-dining','5000');set('fmto-e-impulse','4000');set('fmto-e-entertain','2000');
  set('fmto-inv-sip','15000');set('fmto-inv-sip-dur','24');set('fmto-inv-lump','300000');set('fmto-inv-ppf','500000');
  set('fmto-inv-term','no');set('fmto-inv-health','yes');set('fmto-inv-health-amt','500000');set('fmto-inv-emerg','120000');set('fmto-inv-loans','900000');set('fmto-ret-age','60');
  fmtoMembers=[{id:'fmto-m-1',goals:['Education']},{id:'fmto-m-2',goals:['Home']}];fmtoMemberCount=2;fmtoRenderMembers();
  set('fmto-m-1-name','Aarav');set('fmto-m-1-age','6');set('fmto-m-1-rel','Child');set('fmto-m-1-edu','School');
  set('fmto-m-2-name','Priya');set('fmto-m-2-age','32');set('fmto-m-2-rel','Spouse');set('fmto-m-2-edu','Working');
  fmtoLiveTotal();fmtoGoStep(1);
  var b=document.getElementById('fmto-sample-note');if(b)b.textContent='Sample family loaded — tap Continue through the steps, or jump straight to the report.';
}

/* ════════ "WHAT IF IT GOES WRONG" — risk scenarios with graphs ════════ */
var FMTO_RT=null;
function fmtoLineChart(series,xl,o){
  o=o||{};var W=400,H=190,pL=50,pR=10,pT=14,pB=28,iW=W-pL-pR,iH=H-pT-pB,n=xl.length;
  var all=[];series.forEach(function(s){all=all.concat(s.pts);});
  var mx=Math.max.apply(null,all.concat([1])),mn=Math.min.apply(null,all.concat([0]));
  var pad=(mx-mn)*0.08||1;mx+=pad;if(mn<0)mn-=pad;
  var xp=function(i){return pL+(n>1?i/(n-1):0)*iW;},yp=function(v){return pT+iH-(v-mn)/(mx-mn)*iH;};
  var fm=function(v){var a=Math.abs(v),s=v<0?'−':'';return s+(a>=1e7?(a/1e7).toFixed(1)+'Cr':a>=1e5?(a/1e5).toFixed(a>=1e6?0:1)+'L':a>=1e3?(a/1e3).toFixed(0)+'K':Math.round(a));};
  var g='';
  [0,.25,.5,.75,1].forEach(function(f){var v=mn+(mx-mn)*f;g+='<line x1="'+pL+'" x2="'+(W-pR)+'" y1="'+yp(v).toFixed(1)+'" y2="'+yp(v).toFixed(1)+'" stroke="#eef2f0"/><text x="'+(pL-4)+'" y="'+(yp(v)+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#9ca3af">'+fm(v)+'</text>';});
  if(mn<0)g+='<line x1="'+pL+'" x2="'+(W-pR)+'" y1="'+yp(0).toFixed(1)+'" y2="'+yp(0).toFixed(1)+'" stroke="#6b7a74" stroke-width="1.2"/><rect x="'+pL+'" y="'+yp(0).toFixed(1)+'" width="'+iW+'" height="'+(yp(mn)-yp(0)).toFixed(1)+'" fill="#fdecec" opacity=".6"/>';
  var step=Math.max(1,Math.ceil(n/6));
  xl.forEach(function(l,i){if(i%step===0||i===n-1)g+='<text x="'+xp(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="9" fill="#9ca3af">'+l+'</text>';});
  if(o.mark!=null){g+='<line x1="'+xp(o.mark).toFixed(1)+'" x2="'+xp(o.mark).toFixed(1)+'" y1="'+pT+'" y2="'+(pT+iH)+'" stroke="#e53e3e" stroke-dasharray="3 3"/><text x="'+(xp(o.mark)+4).toFixed(1)+'" y="'+(pT+10)+'" font-size="9" fill="#e53e3e" font-weight="600">'+fmtoEsc(o.markLabel||'')+'</text>';}
  series.forEach(function(s){g+='<path d="'+s.pts.map(function(v,i){return (i?'L':'M')+xp(i).toFixed(1)+' '+yp(v).toFixed(1);}).join('')+'" fill="none" stroke="'+s.color+'" stroke-width="2.4" stroke-linejoin="round" '+(s.dash?'stroke-dasharray="5 3"':'')+'/>';});
  var leg='<div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;">'+series.map(function(s){return '<span style="display:flex;align-items:center;gap:6px;font-size:11.5px;"><span style="width:16px;border-top:3px '+(s.dash?'dashed':'solid')+' '+s.color+';"></span>'+s.name+'</span>';}).join('')+'</div>';
  var id='lc'+(++FMTO_LCN);FMTO_LC[id]={series:series,xl:xl,pL:pL,iW:iW,W:W,H:H,pT:pT,iH:iH,n:n,yp:yp,pR:pR};
  return '<div class="fmto-lc" data-lc="'+id+'"><svg viewBox="0 0 '+W+' '+H+'" style="width:100%;display:block;">'+g+'<line class="fmto-lc-cur" x1="0" x2="0" y1="'+pT+'" y2="'+(pT+iH)+'" style="display:none"/><g class="fmto-lc-dots"></g></svg><div class="fmto-lc-tip" style="display:none"></div></div>'+leg;
}
var FMTO_LC={},FMTO_LCN=0,FMTO_RA={},FMTO_HV={};
function fmtoHoverReg(svg,c){FMTO_HV[svg.id]=c;svg.setAttribute('data-hv',svg.id);svg.style.cursor='crosshair';if(svg.parentNode&&getComputedStyle(svg.parentNode).position==='static')svg.parentNode.style.position='relative';}
(function(){
function clear(svg){var a=svg.querySelector('.hv-g');if(a)a.remove();var t=svg.parentNode.querySelector('.fmto-lc-tip[data-for="'+svg.id+'"]');if(t)t.style.display='none';}
function mv(e){
  var svg=e.target.closest&&e.target.closest('svg[data-hv]');if(!svg)return;var c=FMTO_HV[svg.id];if(!c)return;
  var r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*c.W;
  if(px<c.pL-8||px>c.W-c.pR+8){clear(svg);return}
  var i=Math.max(0,Math.min(c.n-1,Math.round((px-c.pL)/c.iW*(c.n-1)))),x=c.pL+(c.n>1?i/(c.n-1):0)*c.iW;
  var old=svg.querySelector('.hv-g');if(old)old.remove();
  var g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','hv-g');g.setAttribute('pointer-events','none');
  g.innerHTML='<line x1="'+x+'" x2="'+x+'" y1="'+c.pT+'" y2="'+(c.pT+c.iH)+'" stroke="#13211d" stroke-dasharray="3 3" opacity=".55"/>'+c.series.map(function(s){return '<circle cx="'+x.toFixed(1)+'" cy="'+c.yp(s.pts[i]).toFixed(1)+'" r="4.5" fill="'+s.color+'" stroke="#fff" stroke-width="2"/>'}).join('');
  svg.appendChild(g);
  var tip=svg.parentNode.querySelector('.fmto-lc-tip[data-for="'+svg.id+'"]');
  if(!tip){tip=document.createElement('div');tip.className='fmto-lc-tip';tip.setAttribute('data-for',svg.id);svg.parentNode.appendChild(tip);}
  tip.innerHTML='<div class="fmto-lc-tm">'+fmtoEsc(String(c.xl(i)))+'</div>'+c.series.map(function(s){return '<div class="fmto-lc-tr"><i style="background:'+s.color+'"></i><span>'+fmtoEsc(s.name)+'</span><b>'+fmtoFmt(s.pts[i])+'</b></div>'}).join('');
  tip.style.display='block';var sr=svg.getBoundingClientRect(),pr=svg.parentNode.getBoundingClientRect(),off=sr.left-pr.left,lx=x/c.W*sr.width+14;
  if(lx>sr.width-tip.offsetWidth-4)lx=x/c.W*sr.width-tip.offsetWidth-14;
  tip.style.left=(off+Math.max(2,lx))+'px';tip.style.top=(sr.top-pr.top+6)+'px';
}
document.addEventListener('mousemove',mv);
document.addEventListener('touchmove',function(e){if(e.touches[0])mv({target:e.target,clientX:e.touches[0].clientX})},{passive:true});
document.addEventListener('mouseout',function(e){var v=e.target.closest&&e.target.closest('svg[data-hv]');if(v&&!(e.relatedTarget&&v.contains(e.relatedTarget)))clear(v)});
})();
(function(){
function move(e){
  var w=e.target.closest&&e.target.closest('.fmto-lc');if(!w)return;var c=FMTO_LC[w.getAttribute('data-lc')];if(!c)return;
  var svg=w.querySelector('svg'),r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*c.W;
  var tip=w.querySelector('.fmto-lc-tip'),cur=w.querySelector('.fmto-lc-cur'),dots=w.querySelector('.fmto-lc-dots');
  if(px<c.pL-8||px>c.W-c.pR+8){hide(w);return}
  var i=Math.max(0,Math.min(c.n-1,Math.round((px-c.pL)/c.iW*(c.n-1)))),x=c.pL+(c.n>1?i/(c.n-1):0)*c.iW;
  cur.setAttribute('x1',x);cur.setAttribute('x2',x);cur.style.display='';
  dots.innerHTML=c.series.map(function(s){return '<circle cx="'+x.toFixed(1)+'" cy="'+c.yp(s.pts[i]).toFixed(1)+'" r="4.5" fill="'+s.color+'" stroke="#fff" stroke-width="2"/>'}).join('');
  tip.innerHTML='<div class="fmto-lc-tm">'+fmtoEsc(String(c.xl[i]))+'</div>'+c.series.map(function(s){var v=s.pts[i];return '<div class="fmto-lc-tr"><i style="background:'+s.color+'"></i><span>'+fmtoEsc(String(s.name).replace(/<[^>]+>/g,''))+'</span><b style="'+(v<0?'color:#e53e3e':'')+'">'+(v<0?'−':'')+fmtoFmt(Math.abs(v))+'</b></div>'}).join('');
  tip.style.display='block';var left=x/c.W*r.width+14;if(left>r.width-tip.offsetWidth-4)left=x/c.W*r.width-tip.offsetWidth-14;tip.style.left=Math.max(2,left)+'px';tip.style.top='6px';
}
function hide(w){var t=w.querySelector('.fmto-lc-tip'),c=w.querySelector('.fmto-lc-cur'),d=w.querySelector('.fmto-lc-dots');if(t)t.style.display='none';if(c)c.style.display='none';if(d)d.innerHTML=''}
document.addEventListener('mousemove',move);
document.addEventListener('touchmove',function(e){if(e.touches[0])move({target:e.target,clientX:e.touches[0].clientX})},{passive:true});
document.addEventListener('mouseout',function(e){var w=e.target.closest&&e.target.closest('.fmto-lc');if(w&&!w.contains(e.relatedTarget))hide(w)});
})();
function fmtoAssets(X){return X.lump+X.ppf+X.emerg;}
/* 1. Major medical bill in year 3 */
function fmtoRiskMedical(X){
  var ra=FMTO_RA,bill=ra.med_bill!=null?ra.med_bill:800000,yr=Math.max(1,Math.min(10,Math.round(ra.med_year||3))),A0=fmtoAssets(X),save=12*Math.max(0,X.sav);
  var oopNow=Math.max(0,bill-X.healthAmt),oopPlan=Math.max(0,bill-Math.max(X.healthAmt,X.healthNeed));
  var run=function(oop){var W=A0,P=[W],t;for(t=1;t<=10;t++){W=W>=0?W*1.08+save:W*1.12+save;if(t===yr)W-=oop;P.push(W);}return P;};
  var A=run(oopNow),B=run(oopPlan),xl=A.map(function(_,i){return 'Yr '+i;});
  var bad=oopNow>0;
  return {fields:[{k:'med_bill',label:'Hospital bill (₹)',val:bill,step:50000},{k:'med_year',label:'Illness happens in year',val:yr,step:1,max:10}],key:'med',icon:'🏥',tab:'Medical emergency',level:oopNow<=0?0:oopNow>fmtoAssets(X)?2:1,
   head:bad?'A serious illness in year '+yr+' could cost you '+fmtoFmt(oopNow)+' out of pocket':'A serious illness would be covered',
   chart:fmtoLineChart([{name:'As things stand',color:'#e53e3e',pts:A},{name:'With recommended cover ('+fmtoFmt(X.healthNeed)+')',color:'#1D9E75',pts:B}],xl,{mark:yr,markLabel:'Hospital bill'}),
   text:bad?'We assumed a major hospitalisation of about '+fmtoFmt(bill)+' (heart, cancer or accident treatment). '+(X.hasHealth?'Your cover of '+fmtoFmt(X.healthAmt)+' leaves you paying the rest yourself':'With no health insurance you pay all of it')+'. '+(oopNow>fmtoAssets(X)?'That is more than your savings of '+fmtoFmt(fmtoAssets(X))+', so you would have to borrow, and the red area on the chart shows debt building up.':'It would wipe out '+Math.min(100,Math.round(oopNow/Math.max(1,fmtoAssets(X))*100))+'% of your current savings and slow your goals for years.')
     :'With '+fmtoFmt(X.healthAmt)+' of cover, a '+fmtoFmt(bill)+' bill is paid by the insurer and your savings keep growing. Review the cover every few years as hospital costs rise.'};
}
/* 2. Job loss / income break */
function fmtoRiskJob(X){
  var ra=FMTO_RA,months=Math.max(3,Math.min(36,Math.round(ra.job_months||9))),A=[],B=[],xl=[],m;
  var jexp=ra.job_exp!=null?ra.job_exp:X.exp,jem=ra.job_emerg!=null?ra.job_emerg:X.emerg,jtar=6*jexp;X=Object.assign({},X,{exp:jexp,emerg:jem,emergTarget:jtar,emergMonths:jexp>0?jem/jexp:0});
  for(m=0;m<=months;m++){A.push(X.emerg-X.exp*m);B.push(X.emergTarget-X.exp*m);xl.push(m+'m');}
  var out=X.exp>0?X.emergMonths:0,lvl=out>=6?0:out>=3?1:2;
  return {fields:[{k:'job_months',label:'Months without income',val:months,step:1,max:36},{k:'job_exp',label:'Monthly expenses (₹)',val:jexp,step:1000},{k:'job_emerg',label:'Emergency savings today (₹)',val:jem,step:10000}],key:'job',icon:'💼',tab:'Job loss',level:lvl,
   head:out>=6?'You could manage about '+Math.floor(out)+' months without income':'Your money runs out in about '+(out<1?'less than a month':out.toFixed(1)+' months')+' if income stops',
   chart:fmtoLineChart(out>=6?[{name:'Your money after income stops ('+out.toFixed(1)+' months)',color:'#1D9E75',pts:A}]:[{name:'As things stand ('+out.toFixed(1)+' months)',color:'#e53e3e',pts:A},{name:'With a 6-month fund',color:'#1D9E75',pts:B}],xl,{}),
   text:'If your income stopped, normal expenses of '+fmtoFmt(X.exp)+'/month continue (rent, EMIs, school fees). '+(out<6?'Below the zero line you would be using credit cards, loans or breaking long-term investments at a bad time. Finding a new job usually takes 3–6 months.':'A 6-month fund gives you time to find a new job without touching investments.')+' Even a full 6-month fund is thin for a 9-month break — the plan is a minimum, not a ceiling.'};
}
/* 3. Death / disability of the earning member */
function fmtoRiskDeath(X){
  var ra=FMTO_RA,years=Math.max(3,Math.min(30,Math.round(ra.death_years||15)));X=Object.assign({},X,{termAmt:ra.death_cover!=null?ra.death_cover:X.termAmt,termNeed:ra.death_need!=null?ra.death_need:X.termNeed});
  var B0=fmtoAssets(X),run=function(payout){var B=B0+payout,P=[B],runOut=null,m;for(m=1;m<=years*12;m++){B=B*(1+0.07/12)-X.exp*Math.pow(1.06,m/12);if(B<=0&&runOut===null)runOut=m;if(m%12===0)P.push(Math.max(0,B));if(B<0)B=0;}return {P:P,out:runOut};};
  var a=run(X.termAmt),b=run(X.termNeed),xl=a.P.map(function(_,i){return 'Yr '+i;});
  var aOut=a.out?a.out/12:null;
  var lvl=aOut===null?0:aOut<5?2:1;
  return {fields:[{k:'death_cover',label:'Term cover today (₹)',val:X.termAmt,step:500000},{k:'death_need',label:'Recommended cover (₹)',val:X.termNeed,step:500000},{k:'death_years',label:'Years to show',val:years,step:1,max:30}],key:'death',icon:'🛡️',tab:'Loss of earner',level:lvl,
   head:aOut===null?'Your family would be financially secure for 15+ years':'If the earning member were gone, your family’s money would last about '+(aOut<1?'under a year':aOut.toFixed(1)+' years'),
   chart:fmtoLineChart([{name:'As things stand (cover '+fmtoFmt(X.termAmt)+')',color:'#e53e3e',pts:a.P},{name:'With recommended term cover ('+fmtoFmt(X.termNeed)+')',color:'#1D9E75',pts:b.P}],xl,{}),
   text:'Assumes household income stops, expenses continue at '+fmtoFmt(X.exp)+'/month (rising 6% a year) and savings earn 7%. '+(aOut===null?'Your cover and savings are enough.':'The line touching zero is the day the money is gone — school fees, EMIs and daily living would have to be met some other way.')+(b.out?' Even recommended cover lasts about '+(b.out/12).toFixed(1)+' years in this stress test; a longer-term plan or more cover would be needed.':' With recommended term cover the family stays secure for the whole period.')};
}
/* 4. Cost of waiting / not investing enough */
function fmtoRiskDelay(X){
  var R=fmtoRetire(X,FMTO_RATE),yrs=Math.min(30,R.yrs),free=Math.max(0,X.sav-X.sip),extra=Math.min(free,Math.max(R.extra,Math.max(0,X.income*.15-X.sip)));
  var ra=FMTO_RA,delay=Math.max(1,Math.min(15,Math.round(ra.wait_delay||5)));if(ra.wait_extra!=null)extra=ra.wait_extra;
  var rec=X.sip+extra,A=[],B=[],C=[],xl=[],t;
  for(t=0;t<=yrs;t++){var base=X.lump*Math.pow(1+FMTO_RATE/100,t)+X.ppf*Math.pow(1.075,t);A.push(base+fmtoSipFV(X.sip,t,FMTO_RATE));B.push(base+fmtoSipFV(rec,t,FMTO_RATE));C.push(base+fmtoSipFV(X.sip,Math.min(t,delay),FMTO_RATE)*Math.pow(1+FMTO_RATE/100,Math.max(0,t-delay))+(t>delay?fmtoSipFV(rec,t-delay,FMTO_RATE):0));xl.push('Yr '+t);}
  var lvl=extra<=0?(R.gap>0?1:0):(R.pct<50?2:R.pct<100?1:0),loss=B[yrs]-C[yrs];
  return {fields:[{k:'wait_extra',label:'Extra SIP per month (₹)',val:extra,step:1000},{k:'wait_delay',label:'Years of waiting',val:delay,step:1,max:15}],key:'wait',icon:'⏳',tab:'Waiting / under-investing',level:lvl,
   head:extra>0?'Starting '+fmtoFmt(extra)+'/month more today could add '+fmtoFmt(B[yrs]-A[yrs])+' by age '+(X.age+yrs):'You are already investing close to what your free cash allows',
   chart:fmtoLineChart([{name:'Keep current SIP only',color:'#e53e3e',pts:A},{name:'Add '+fmtoFmt(extra)+'/mo today',color:'#1D9E75',pts:B},{name:'Same, but wait '+delay+' years',color:'#d97706',pts:C,dash:true}],xl,{}),
   text:extra>0?'Total wealth at age '+(X.age+yrs)+' (incl. existing funds and PPF/FD) at '+FMTO_RATE+'% p.a.: '+fmtoFmt(A[yrs])+' if nothing changes, '+fmtoFmt(B[yrs])+' if you start now, and '+fmtoFmt(C[yrs])+' if you wait '+delay+' years — waiting costs about <b>'+fmtoFmt(loss)+'</b>. Time in the market does more work than the amount.':'Your free monthly cash after expenses and SIP is small, so the lever is spending: trim wants, then raise the SIP. See the "What if I invest more?" sliders below.'};
}
function fmtoRiskHtml(){
  var X=FMTO_X; if(!X||X.income<=0)return '';
  var S=[fmtoRiskMedical(X),fmtoRiskJob(X),fmtoRiskDeath(X),fmtoRiskDelay(X)];
  if(FMTO_RT===null||!S.some(function(s){return s.key===FMTO_RT;})){var w=S.slice().sort(function(a,b){return b.level-a.level;})[0];FMTO_RT=w.key;}
  var cur=S.filter(function(s){return s.key===FMTO_RT;})[0],col=['#1D9E75','#d97706','#e53e3e'],lab=['Protected','Partly protected','At risk'];
  var tabs=S.map(function(s){return '<button type="button" class="fmto-rtab'+(s.key===FMTO_RT?' on':'')+'" onclick="fmtoRiskTab(\''+s.key+'\')"><span>'+s.icon+'</span> '+s.tab+'<i style="background:'+col[s.level]+'"></i></button>';}).join('');
  var anyRisk=S.some(function(s){return s.level>0;});
  return '<div id="fmto-risk" class="fmto-sec-title" style="display:block;">⚠️ What could happen if you don’t act</div>'
   +'<div class="fmto-card"><div class="fmto-fine" style="margin:0 0 .7rem;">'+(anyRisk?'Tap a scenario. <span style="color:#e53e3e;font-weight:600;">Red</span> = what happens to your family as things stand today, <span style="color:#1D9E75;font-weight:600;">green</span> = if you follow the recommendation.':'You are covered on all four. Tap through to see how the plan holds up.')+'</div>'
   +'<div class="fmto-rtabs" id="fmto-risk-tabs">'+tabs+'</div>'
   +'<div class="fmto-ra"><div class="fmto-ra-h"><b>✏️ Change the numbers</b><button type="button" onclick="fmtoRAReset()">Reset</button></div><div class="fmto-ra-g">'+(cur.fields||[]).map(function(f){return '<label>'+f.label+'<input type="number" inputmode="numeric" min="0"'+(f.max?' max="'+f.max+'"':'')+' step="'+f.step+'" value="'+Math.round(f.val)+'" oninput="fmtoRA(\''+f.k+'\',this.value)"></label>';}).join('')+'</div></div>'
   +'<div id="fmto-risk-dyn">'
   +'<div class="fmto-risk-badge" style="background:'+col[cur.level]+'1a;color:'+col[cur.level]+';">'+lab[cur.level]+'</div><div style="font-family:\'DM Serif Display\',serif;font-size:17px;line-height:1.35;margin:.4rem 0 .6rem;">'+cur.head+'</div>'
   +cur.chart+fmtoPlain(cur.text)+'</div>'
   +'<div class="fmto-fine">Illustrative stress tests using simple assumptions (stated above); real events and costs vary. Not a prediction or a recommendation of any product.</div></div>';
}
function fmtoRA(k,v){
  v=parseFloat(v);if(isNaN(v)||v<0)delete FMTO_RA[k];else FMTO_RA[k]=v;
  var t=document.createElement('div');t.innerHTML=fmtoRiskHtml();
  ['fmto-risk-tabs','fmto-risk-dyn'].forEach(function(id){var a=document.getElementById(id),b=t.querySelector('#'+id);if(a&&b)a.innerHTML=b.innerHTML;});
}
function fmtoRAReset(){FMTO_RA={};var el=document.getElementById('fmto-risk-wrap');if(el)el.innerHTML=fmtoRiskHtml();}
function fmtoRiskTab(k){
  FMTO_RT=k;var el=document.getElementById('fmto-risk-wrap');if(el)el.innerHTML=fmtoRiskHtml();
}

function fmtoReset() {
  document.querySelectorAll('#family-tool-overlay input, #family-tool-overlay select').forEach(function(el){
    if(el.tagName==='SELECT') el.selectedIndex=0; else el.value='';
  });
  fmtoMembers=[]; fmtoMemberCount=0; fmtoRenderMembers();
  document.getElementById('fmto-dashboard').style.display='none';
  document.getElementById('fmto-progress-wrap').style.display='block';
  for(var i=1;i<=4;i++){var s=document.getElementById('fmto-step-'+i);if(s)s.style.display='';}
  fmtoGoStep(1);
}
