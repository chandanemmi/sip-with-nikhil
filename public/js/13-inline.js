
// ════════════════════════════════════════
//  PDF REPORT GENERATOR
// ════════════════════════════════════════

function openPdfModal() {
  // Pre-fill from logged-in user if available
  var user = (typeof loadUser === 'function') ? loadUser() : null;
  if (user) {
    if (user.name)   pdfSet('pf-name', user.name);
    if (user.age)    pdfSet('pf-age',  user.age);
    if (user.city)   pdfSet('pf-city', user.city);
    if (user.sip)    pdfSet('pf-sip',  user.sip);
    if (user.risk)   pdfSet('pf-risk', user.risk);
    if (user.goals && user.goals.length) {
      var goalMap = {'Buy a Home':'Buy a Home','Children\'s Education':'Children\'s Education','Early Retirement':'Retirement Planning','Wealth Creation':'Wealth Creation','Emergency Fund':'Emergency Fund','Travel Fund':'Travel Fund'};
      var g = user.goals[0].replace(/^[\u{1F300}-\u{1FFFF}\s]+/u,'').trim();
      if (goalMap[g]) pdfSet('pf-goal', goalMap[g]);
    }
  }
  document.getElementById('pdf-overlay').classList.add('show');
  overlayOpen();
  pdfRefresh();
}
function closePdfModal() {
  document.getElementById('pdf-overlay').classList.remove('show');
  overlayClose();
}
function pdfHandleOverlay(e) { if(e.target===document.getElementById('pdf-overlay')) closePdfModal(); }
function pdfSet(id, val) { var el=document.getElementById(id); if(el) el.value=val; }
function pdfGet(id, fallback) { var el=document.getElementById(id); return el&&el.value.trim()?el.value.trim():(fallback||''); }
var pdfFmt = function(n){ n=parseFloat(n)||0; return fmt(n); };
var pdfEsc = function(s){ return escHtml(s); };

function pdfCalc() {
  var sip    = parseFloat(pdfGet('pf-sip','10000'))||10000;
  var rate   = parseFloat(pdfGet('pf-rate','12'))||12;
  var years  = parseFloat(pdfGet('pf-years','10'))||10;
  var n      = years * 12;
  var mr     = rate / 100 / 12;
  var fv     = sip * ((Math.pow(1+mr,n)-1)/mr) * (1+mr);
  var invested = sip * n;
  var returns  = fv - invested;
  var cagr     = rate; // approximation
  var target   = parseFloat(pdfGet('pf-target','5000000'))||5000000;
  var progress = Math.min(100, Math.round((fv/target)*100));
  // Yearly projections
  var rows = [1,2,3,5,10,15,20].filter(function(y){return y<=years;});
  if(rows[rows.length-1]!==years) rows.push(years);
  var projections = rows.map(function(y){
    var nn=y*12, ffv=sip*((Math.pow(1+mr,nn)-1)/mr)*(1+mr);
    return {year:y, invested:sip*nn, value:ffv, gain:ffv-(sip*nn), pct:Math.round(((ffv/(sip*nn))-1)*100)};
  });
  return {sip,rate,years,fv,invested,returns,cagr,target,progress,projections};
}

function pdfRefresh() {
  var name   = pdfGet('pf-name','Valued Client');
  var age    = pdfGet('pf-age','—');
  var city   = pdfGet('pf-city','—');
  var goal   = pdfGet('pf-goal','Wealth Creation');
  var risk   = pdfGet('pf-risk','Moderate');
  var f1     = pdfGet('pf-f1','Mirae Asset Large Cap Fund');
  var f2     = pdfGet('pf-f2','Axis Midcap Fund');
  var f3     = pdfGet('pf-f3','Parag Parikh Flexi Cap Fund');
  var c      = pdfCalc();
  var today  = new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
  var refNo  = 'NW-'+new Date().getFullYear()+'-'+String(Math.floor(Math.random()*9000)+1000);

  // Fund allocation based on risk
  var allocs = risk==='Conservative' ? [50,30,20] : risk==='Aggressive' ? [25,45,30] : [40,35,25];
  var fundSips = allocs.map(function(p){return {pct:p, amt:Math.round(c.sip*p/100)};});

  // Projection rows HTML
  var projRows = c.projections.map(function(p){
    return '<tr><td>Year '+p.year+'</td><td>'+pdfFmt(p.invested)+'</td><td class="bold">'+pdfFmt(p.value)+'</td><td class="green">+'+pdfFmt(p.gain)+'</td><td class="green">+'+p.pct+'%</td></tr>';
  }).join('');

  // Bar chart
  var barMax = c.fv;
  var barRows = c.projections.filter(function(p,i){return i%Math.max(1,Math.floor(c.projections.length/4))===0||i===c.projections.length-1;}).map(function(p){
    var wInv = Math.round((p.invested/barMax)*100);
    var wVal = Math.round((p.value/barMax)*100);
    return '<div class="pdf-bar-row"><div class="pdf-bar-label">Yr '+p.year+'</div><div class="pdf-bar-track"><div class="pdf-bar-fill" style="width:'+wVal+'%;background:linear-gradient(90deg,#b2ecd8,#1D9E75);"></div></div><div class="pdf-bar-val">'+pdfFmt(p.value)+'</div></div>';
  }).join('');

  document.getElementById('pdf-paper').innerHTML = `
<div class="pdf-hdr">
  <div class="pdf-brand">Nikhil<span>.</span>Wealth</div>
  <div class="pdf-tagline">AMFI Registered · NJ Wealth Partner</div>
  <div class="pdf-hdr-right">
    <div class="pdf-hdr-label">Investment Report</div>
    <div class="pdf-hdr-date">${today}</div>
    <div class="pdf-hdr-ref">Ref: ${refNo}</div>
  </div>
</div>

<div class="pdf-client-bar">
  <div class="pdf-client-field"><div class="pdf-client-label">Prepared for</div><div class="pdf-client-val">${pdfEsc(name)}</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">Age</div><div class="pdf-client-val">${pdfEsc(age)}</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">City</div><div class="pdf-client-val">${pdfEsc(city)}</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">Risk Profile</div><div class="pdf-client-val">${pdfEsc(risk)}</div></div>
</div>

<div class="pdf-body">

  <div class="pdf-section">
    <div class="pdf-section-title">Financial Goal</div>
    <div class="pdf-goal-card">
      <div>
        <div class="pdf-goal-name">${pdfEsc(goal)}</div>
        <div class="pdf-goal-meta">Monthly SIP: ${pdfFmt(c.sip)} · Rate: ${c.rate}% p.a. · ${risk} risk</div>
      </div>
      <div class="pdf-goal-horizon">
        <div class="pdf-goal-horizon-val">${c.years} yrs</div>
        <div class="pdf-goal-horizon-lbl">Time Horizon</div>
      </div>
    </div>
  </div>

  <div class="pdf-section">
    <div class="pdf-section-title">SIP Summary</div>
    <div class="pdf-sip-grid">
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(c.sip)}<span style="font-size:12px;font-family:'DM Sans',sans-serif;color:#999;">/mo</span></div><div class="pdf-sip-label">Monthly SIP</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(c.invested)}</div><div class="pdf-sip-label">Total Invested</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val green">${pdfFmt(c.fv)}</div><div class="pdf-sip-label">Expected Corpus</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val green">+${pdfFmt(c.returns)}</div><div class="pdf-sip-label">Expected Returns</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val green">${c.rate}%</div><div class="pdf-sip-label">Expected CAGR</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val">${c.progress}%</div><div class="pdf-sip-label">Goal Progress</div></div>
    </div>
  </div>

  <div class="pdf-section">
    <div class="pdf-section-title">Recommended Fund Allocation</div>
    <table class="pdf-table">
      <thead><tr><th>Fund Name</th><th>Allocation</th><th>Monthly SIP</th><th>Category</th></tr></thead>
      <tbody>
        <tr><td class="bold">${pdfEsc(f1)}</td><td>${allocs[0]}%</td><td class="green">${pdfFmt(fundSips[0].amt)}</td><td>Large Cap</td></tr>
        <tr><td class="bold">${pdfEsc(f2)}</td><td>${allocs[1]}%</td><td class="green">${pdfFmt(fundSips[1].amt)}</td><td>Mid Cap</td></tr>
        <tr><td class="bold">${pdfEsc(f3)}</td><td>${allocs[2]}%</td><td class="green">${pdfFmt(fundSips[2].amt)}</td><td>Flexi Cap</td></tr>
      </tbody>
    </table>
  </div>

  <div class="pdf-section">
    <div class="pdf-section-title">Expected Growth Projection</div>
    <table class="pdf-table">
      <thead><tr><th>Year</th><th>Invested</th><th>Corpus Value</th><th>Total Gains</th><th>Return</th></tr></thead>
      <tbody>${projRows}</tbody>
    </table>
    <div class="pdf-bar-section">${barRows}</div>
  </div>

  <div class="pdf-section">
    <div class="pdf-section-title">Your Advisor</div>
    <div class="pdf-advisor-box">
      <div>
        <div class="pdf-advisor-name">Nikhil Fredricks</div>
        <div class="pdf-advisor-meta">AMFI Registered Mutual Fund Distributor · ARN-315319</div>
        <div class="pdf-advisor-meta" style="margin-top:4px;">NJ Wealth Partner · Aditya Birla Insurance</div>
      </div>
      <div class="pdf-advisor-contacts">
        <div>📞 +91 97310 94521</div>
        <div>🌐 nikhil.wealth</div>
        <div>📍 Bengaluru, Karnataka</div>
      </div>
    </div>
    <div class="pdf-disclaimer">
      <p><strong>Disclaimer:</strong> This report is prepared based on inputs provided by the client and is for informational purposes only. Mutual fund investments are subject to market risks. Past performance is not indicative of future results. Please read all scheme-related documents carefully before investing. Returns shown are indicative estimates based on the expected annual return rate provided. Actual returns may vary. This document does not constitute financial advice. Please consult your advisor before making investment decisions.</p>
    </div>
  </div>

</div>

<div class="pdf-footer">
  <div class="pdf-footer-brand">Nikhil.Wealth</div>
  <div class="pdf-footer-reg">AMFI Reg. ARN-315319 · SEBI Registered</div>
  <div class="pdf-footer-page">Page 1 of 1</div>
</div>
`;
}

// ── Download as PDF ──
function pdfDownload() {
  var btn = document.getElementById('pdf-dl-btn');
  btn.disabled = true;
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white" style="animation:spin .7s linear infinite"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg> Generating…';

  var paper = document.getElementById('pdf-paper');
  var name  = pdfGet('pf-name','Investment_Report').replace(/\s+/g,'_');

  html2canvas(paper, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: 595,
  }).then(function(canvas) {
    var imgData = canvas.toDataURL('image/jpeg', 0.95);
    var pdf = new jspdf.jsPDF({ orientation:'portrait', unit:'px', format:[595, 842] });
    var pageH = 842;
    var totalH = canvas.height / 2; // because scale:2
    var rendered = 0;
    var pageNum = 0;

    while(rendered < totalH) {
      if(pageNum > 0) pdf.addPage();
      var sliceH = Math.min(pageH, totalH - rendered);
      // Create a slice canvas
      var sliceCanvas = document.createElement('canvas');
      sliceCanvas.width  = 595 * 2;
      sliceCanvas.height = sliceH * 2;
      var ctx = sliceCanvas.getContext('2d');
      ctx.drawImage(canvas, 0, rendered*2, 595*2, sliceH*2, 0, 0, 595*2, sliceH*2);
      var sliceData = sliceCanvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(sliceData, 'JPEG', 0, 0, 595, sliceH);
      rendered += sliceH;
      pageNum++;
    }

    pdf.save('NikhilWealth_Report_' + name + '_' + new Date().getFullYear() + '.pdf');
    btn.disabled = false;
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Downloaded!';
    setTimeout(function(){ btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg> Download PDF'; }, 2500);
  }).catch(function(err) {
    console.error('PDF error:', err);
    btn.disabled = false;
    btn.innerHTML = 'Retry Download';
    if(typeof showDemoToast==='function') showDemoToast('⚠️ PDF generation failed. Try again.');
  });
}

// ── Share on WhatsApp ──
function pdfShareWA() {
  var name   = pdfGet('pf-name','');
  var goal   = pdfGet('pf-goal','Wealth Creation');
  var sip    = pdfFmt(parseFloat(pdfGet('pf-sip','10000'))||10000);
  var years  = pdfGet('pf-years','10');
  var c      = pdfCalc();
  var msg    = encodeURIComponent(
    '📊 *My Investment Plan — Nikhil.Wealth*\n\n'
    + (name ? '👤 *Client:* ' + name + '\n' : '')
    + '🎯 *Goal:* ' + goal + '\n'
    + '💳 *Monthly SIP:* ' + sip + '\n'
    + '⏳ *Duration:* ' + years + ' years\n'
    + '📈 *Expected Corpus:* ' + pdfFmt(c.fv) + '\n'
    + '💰 *Total Returns:* +' + pdfFmt(c.returns) + '\n\n'
    + 'Prepared by Nikhil Fredricks | AMFI ARN-315319 | +91 97310 94521'
  );
  window.open('https://wa.me/?text=' + msg, '_blank');
}

// ════════════════════════════════════════
//  ULIP ILLUSTRATION GENERATOR
// ════════════════════════════════════════

function openULIPIllusModal(){
  document.getElementById('ulip-illus-overlay').classList.add('show');
  ulipIllusRefresh();
}
function closeULIPIllusModal(){
  document.getElementById('ulip-illus-overlay').classList.remove('show');
}
function ulipIllusHandleOverlay(e){ if(e.target===document.getElementById('ulip-illus-overlay')) closeULIPIllusModal(); }

function ulipIllusRefresh(){
  var clientName = (document.getElementById('ui-client-name').value || '').trim() || 'Valued Client';
  var premium = getRealVal('ul-prem'), term = getRealVal('ul-term'),
      grossReturn = getRealVal('ul-return'), allocPct = getRealVal('ul-alloc'),
      fmcPct = getRealVal('ul-fmc'), mortality = getRealVal('ul-mort'),
      sumAssured = getRealVal('ul-sumassured');
  var netReturn = Math.max(0, grossReturn - fmcPct) / 100;
  var today = new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});

  var fundValue = 0, totalPremiums = 0, rows = '';
  for(var y = 1; y <= term; y++){
    var allocCharge = premium * (allocPct / 100);
    var netPremium = premium - allocCharge;
    totalPremiums += premium;
    fundValue = (fundValue + netPremium - mortality) * (1 + netReturn);
    var deathBenefit = Math.max(sumAssured, fundValue, totalPremiums * 1.05);
    rows += '<tr><td>'+y+'</td><td>'+pdfFmt(premium)+'</td><td class="bold">'+pdfFmt(totalPremiums)+'</td><td class="green">'+pdfFmt(fundValue)+'</td><td class="bold">'+pdfFmt(deathBenefit)+'</td></tr>';
  }
  var finalDeathBenefit = Math.max(sumAssured, fundValue, totalPremiums * 1.05);
  var wealthCreated = fundValue - totalPremiums;

  document.getElementById('ulip-illus-paper').innerHTML = `
<div class="pdf-hdr">
  <div class="pdf-brand">Nikhil<span>.</span>Wealth</div>
  <div class="pdf-tagline">AMFI Registered · ARN-315319</div>
  <div class="pdf-hdr-right">
    <div class="pdf-hdr-label">ULIP Illustrative Projection</div>
    <div class="pdf-hdr-date">${today}</div>
    <div class="pdf-hdr-ref">@ ${grossReturn}% p.a. (gross)</div>
  </div>
</div>

<div class="pdf-client-bar">
  <div class="pdf-client-field"><div class="pdf-client-label">Prepared for</div><div class="pdf-client-val">${pdfEsc(clientName)}</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">Annual Premium</div><div class="pdf-client-val">${pdfFmt(premium)}</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">Policy Term</div><div class="pdf-client-val">${term} Yrs</div></div>
  <div class="pdf-client-field"><div class="pdf-client-label">Sum Assured</div><div class="pdf-client-val">${pdfFmt(sumAssured)}</div></div>
</div>

<div class="pdf-body">
  <div class="pdf-section">
    <div class="pdf-section-title">Year-by-Year Projection</div>
    <table class="pdf-table">
      <thead><tr><th>Policy Year</th><th>Annual Premium</th><th>Total Premium Paid</th><th>Estimated Fund Value</th><th>Death Benefit</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>

  <div class="pdf-section">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(totalPremiums)}</div><div class="pdf-sip-label">Total Premium Paid</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(fundValue)}</div><div class="pdf-sip-label">Estimated Value at Year ${term}</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(wealthCreated)}</div><div class="pdf-sip-label">Total Wealth Created</div></div>
      <div class="pdf-sip-card"><div class="pdf-sip-val">${pdfFmt(finalDeathBenefit)}</div><div class="pdf-sip-label">Death Benefit After Year ${term}</div></div>
    </div>
  </div>

  <div class="pdf-section">
    <div style="background:#fff8e8;border:1px solid #fcd34d;border-radius:10px;padding:.75rem 1rem;font-size:11px;color:#92400e;line-height:1.6;">
      <strong>Important Notes:</strong>
      <ul style="margin:.4rem 0 0;padding-left:1.1rem;">
        <li>Death Benefit is the highest of Sum Assured, Fund Value, or 105% of Total Premiums Paid.</li>
        <li>Returns are not guaranteed. This illustration is for indicative purposes only.</li>
        <li>Actual maturity value may vary based on fund performance, charges, and other applicable factors.</li>
      </ul>
    </div>
  </div>

  <div style="text-align:center;font-size:10px;color:#999;margin-top:1rem;border-top:.5px solid #eee;padding-top:.75rem;">
    Prepared by Nikhil Fredricks | AMFI ARN-315319 | +91 97310 94521 · This is an illustration, not a policy document — please refer to your insurer's official benefit illustration.
  </div>
</div>`;
}

function ulipIllusDownload(){
  var btn = document.getElementById('ulip-illus-dl-btn');
  btn.disabled = true;
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white" style="animation:spin .7s linear infinite"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg> Generating…';

  var paper = document.getElementById('ulip-illus-paper');
  var name = (document.getElementById('ui-client-name').value || 'ULIP_Illustration').trim().replace(/\s+/g,'_') || 'ULIP_Illustration';

  html2canvas(paper, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false, width: 595 }).then(function(canvas){
    var pdf = new jspdf.jsPDF({ orientation:'portrait', unit:'px', format:[595, 842] });
    var pageH = 842, totalH = canvas.height / 2, rendered = 0, pageNum = 0;
    while(rendered < totalH){
      if(pageNum > 0) pdf.addPage();
      var sliceH = Math.min(pageH, totalH - rendered);
      var sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = 595*2; sliceCanvas.height = sliceH*2;
      var ctx = sliceCanvas.getContext('2d');
      ctx.drawImage(canvas, 0, rendered*2, 595*2, sliceH*2, 0, 0, 595*2, sliceH*2);
      pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 595, sliceH);
      rendered += sliceH; pageNum++;
    }
    pdf.save('NikhilWealth_ULIP_' + name + '_' + new Date().getFullYear() + '.pdf');
    btn.disabled = false;
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Downloaded!';
    setTimeout(function(){ btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg> Download PDF'; }, 2500);
  }).catch(function(err){
    console.error('PDF error:', err);
    btn.disabled = false;
    btn.innerHTML = 'Retry Download';
    if(typeof showDemoToast==='function') showDemoToast('⚠️ PDF generation failed. Try again.');
  });
}

function ulipIllusShareWA(){
  var clientName = (document.getElementById('ui-client-name').value || '').trim();
  var premium = getRealVal('ul-prem'), term = getRealVal('ul-term'), sumAssured = getRealVal('ul-sumassured');
  var msg = encodeURIComponent(
    '📄 *ULIP Illustration — Nikhil.Wealth*\n\n'
    + (clientName ? '👤 *Client:* ' + clientName + '\n' : '')
    + '💳 *Annual Premium:* ' + pdfFmt(premium) + '\n'
    + '⏳ *Policy Term:* ' + term + ' years\n'
    + '🛡️ *Sum Assured:* ' + pdfFmt(sumAssured) + '\n\n'
    + 'Prepared by Nikhil Fredricks | AMFI ARN-315319 | +91 97310 94521'
  );
  window.open('https://wa.me/?text=' + msg, '_blank');
}
