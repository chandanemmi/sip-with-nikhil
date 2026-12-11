
// ════════════════════════════════════════
//  PORTFOLIO TRACKER (embedded in v9)
// ════════════════════════════════════════
var PT_KEY    = 'nw_portfolio_v1';
var PT_SIM    = 'nw_sim_months';
var ptInvs    = [];
var ptSim     = 0;
var ptFilter  = 'all';
var ptRange   = 1;
var ptEditing = null;
var ptType    = 'sip';

var PT_SEED = [
  {id:'s1',type:'sip',name:'Mirae Asset Large Cap Fund',amount:5000,duration:60,rate:14,startDate:'2022-01-01'},
  {id:'s2',type:'sip',name:'Axis Midcap Fund',amount:3000,duration:36,rate:18,startDate:'2023-04-01'},
  {id:'s3',type:'lump',name:'Parag Parikh Flexi Cap',amount:100000,duration:36,rate:16,startDate:'2022-06-01'},
];

// ── Open / Close ──
function openPortfolio(){
  ptLoad();
  document.getElementById('portfolio-overlay').classList.add('show');
  // Full-screen overlay — don't lock body scroll; inner pt-wrap handles its own scroll
  ptRenderAll();
}
function closePortfolio(){
  document.getElementById('portfolio-overlay').classList.remove('show');
}

// ── Storage ──
function ptSave(){try{localStorage.setItem(PT_KEY,JSON.stringify(ptInvs));localStorage.setItem(PT_SIM,String(ptSim));}catch(e){}}
function ptLoad(){
  try{
    var d=localStorage.getItem(PT_KEY),s=localStorage.getItem(PT_SIM);
    ptInvs = d?JSON.parse(d):PT_SEED.slice();
    ptSim  = s?parseInt(s)||0:0;
  }catch(e){ptInvs=PT_SEED.slice();ptSim=0;}
}

// ── Helpers ──
function ptUid(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function ptParseDate(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function ptMonthDiff(a,b){return(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());}
function ptAddMonths(d,n){var r=new Date(d);r.setMonth(r.getMonth()+n);return r;}
// Aliases to global utilities (avoid duplication)
var ptFmt = function(n){ return fmt(n); };
function ptFmtPct(n){return(n>=0?'+':'')+n.toFixed(2)+'%';}
var ptEsc = function(s){ return escHtml(s); };
function ptFmtDate(d){return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});}

// ── Finance ──
function ptStats(inv,extra){
  var start=ptParseDate(inv.startDate),now=ptAddMonths(new Date(),extra);
  var months=Math.max(0,Math.min(ptMonthDiff(start,now),inv.duration||9999));
  var invested,val;
  if(inv.type==='sip'){
    var mr=inv.rate/100/12;
    invested=inv.amount*months;
    val=mr===0?invested:inv.amount*((Math.pow(1+mr,months)-1)/mr)*(1+mr);
  } else {
    invested=inv.amount;
    var yrs=Math.max(0,ptMonthDiff(start,now)/12);
    val=inv.amount*Math.pow(1+inv.rate/100,yrs);
  }
  var pnl=val-invested,pct=invested>0?(pnl/invested)*100:0;
  var yrs2=Math.max(0.083,ptMonthDiff(start,now)/12);
  var cagr=invested>0?(Math.pow(val/invested,1/yrs2)-1)*100:0;
  return{invested,val,pnl,pct,cagr};
}
function ptTotals(){
  var inv=0,val=0;
  ptInvs.forEach(function(i){var s=ptStats(i,ptSim);inv+=s.invested;val+=s.val;});
  var pnl=val-inv,pct=inv>0?(pnl/inv)*100:0;
  var cagr=inv>0?ptInvs.reduce(function(a,i){var s=ptStats(i,ptSim);return a+s.cagr*s.invested;},0)/inv:0;
  return{inv,val,pnl,pct,cagr};
}

// ── Render Summary ──
function ptRenderSummary(){
  var t=ptTotals();
  document.getElementById('pt-total-invested').textContent=ptFmt(t.inv);
  document.getElementById('pt-current-value').textContent=ptFmt(t.val);
  document.getElementById('pt-invested-sub').textContent='Across '+ptInvs.length+' investment'+(ptInvs.length!==1?'s':'');
  document.getElementById('pt-value-sub').textContent=ptSim>0?'+'+ptSim+' months simulated':'Updated now';
  var pnlEl=document.getElementById('pt-total-pnl');
  pnlEl.textContent=ptFmt(t.pnl);pnlEl.className='pt-val '+(t.pnl>=0?'pos':'neg');
  var badge=document.getElementById('pt-pnl-badge');
  badge.textContent=ptFmtPct(t.pct);badge.className='pt-badge '+(t.pnl>=0?'pos':'neg');
  var cagrEl=document.getElementById('pt-cagr');
  cagrEl.textContent=ptFmtPct(t.cagr);cagrEl.className='pt-val '+(t.cagr>=0?'pos':'neg');
  document.getElementById('pt-sim-label').textContent='+'+ptSim+' months simulated';
}

// ── Render List ──
function ptRenderList(){
  var list=document.getElementById('pt-inv-list');
  var filtered=ptFilter==='all'?ptInvs:ptInvs.filter(function(i){return i.type===ptFilter;});
  document.getElementById('pt-inv-sub').textContent=ptInvs.length+' investment'+(ptInvs.length!==1?'s':'')+' tracked';
  if(!filtered.length){
    list.innerHTML='<div class="pt-empty"><div class="pt-empty-icon">📊</div><div class="pt-empty-title">No investments yet</div><div class="pt-empty-sub">Add your first SIP or lumpsum investment to start tracking.</div><button class="pt-btn pt-btn-primary" onclick="ptOpenModal()">+ Add Investment</button></div>';
    return;
  }
  list.innerHTML=filtered.map(function(inv){
    var s=ptStats(inv,ptSim),pos=s.pnl>=0;
    var start=ptParseDate(inv.startDate),nowS=ptAddMonths(new Date(),ptSim);
    var months=Math.max(0,Math.min(ptMonthDiff(start,nowS),inv.duration||9999));
    var meta=inv.type==='sip'?'₹'+inv.amount.toLocaleString('en-IN')+'/mo · '+months+'/'+(inv.duration||'∞')+' months · '+inv.rate+'% p.a.':'Lumpsum · '+ptFmtDate(start)+' · '+inv.rate+'% p.a.';
    return '<div class="pt-inv-card">'+
      '<div><div class="pt-inv-name">'+ptEsc(inv.name)+'</div>'+
      '<span class="pt-inv-tag '+(inv.type==='sip'?'sip':'lump')+'">'+(inv.type==='sip'?'SIP':'LUMPSUM')+'</span>'+
      '<div class="pt-inv-meta">'+ptEsc(meta)+'</div></div>'+
      '<div class="pt-col"><div class="pt-col-lbl">Invested</div><div class="pt-col-val">'+ptFmt(s.invested)+'</div></div>'+
      '<div class="pt-col"><div class="pt-col-lbl">Value</div><div class="pt-col-val">'+ptFmt(s.val)+'</div></div>'+
      '<div class="pt-col"><div class="pt-col-lbl">P&amp;L</div><div class="pt-col-val '+(pos?'pos':'neg')+'">'+ptFmt(s.pnl)+'<br><span style="font-size:11px;">'+ptFmtPct(s.pct)+'</span></div></div>'+
      '<div class="pt-col"><div class="pt-col-lbl">CAGR</div><div class="pt-col-val '+(pos?'pos':'neg')+'">'+ptFmtPct(s.cagr)+'</div></div>'+
      '<div class="pt-inv-actions">'+
        '<button class="pt-btn pt-btn-outline pt-btn-sm pt-btn-icon" onclick="ptOpenModal(\''+inv.id+'\')" title="Edit">✏️</button>'+
        '<button class="pt-btn pt-btn-danger pt-btn-sm pt-btn-icon" onclick="ptDelete(\''+inv.id+'\')" title="Delete">🗑</button>'+
      '</div></div>';
  }).join('');
}

// ── Chart ──
function ptSetRange(y,btn){
  ptRange=y;
  document.querySelectorAll('.pt-chart-tab').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  ptRenderChart();
}
function ptRenderChart(){
  var svg=document.getElementById('pt-chart');
  var W=800,H=220,pL=56,pR=16,pT=16,pB=36,iW=W-pL-pR,iH=H-pT-pB;

  if(!ptInvs.length){
    svg.innerHTML='<text x="400" y="115" text-anchor="middle" fill="#5a6460" font-family="DM Sans,sans-serif" font-size="14">Add investments to see growth chart</text>';
    return;
  }

  // Build data points
  var starts=ptInvs.map(function(i){return ptParseDate(i.startDate);});
  var minD=starts.reduce(function(a,b){return a<b?a:b;});
  var nowS=ptAddMonths(new Date(),ptSim);
  var earliest=ptRange===0?minD:new Date(Math.max(minD.getTime(),ptAddMonths(nowS,-ptRange*12).getTime()));
  var totalM=Math.max(1,ptMonthDiff(earliest,nowS));
  // Cap data points for performance
  var step=Math.max(1,Math.floor(totalM/120));
  var pts=[];
  for(var m=0;m<=totalM;m+=step){
    var date=ptAddMonths(earliest,m);
    var inv=0,val=0;
    ptInvs.forEach(function(i){
      var start=ptParseDate(i.startDate);
      if(date<start)return;
      var off=ptSim-ptMonthDiff(date,nowS);
      var s=ptStats(i,off);inv+=s.invested;val+=s.val;
    });
    pts.push({date:date,inv:inv,val:val});
  }
  // Always include the last point
  if(pts[pts.length-1] && ptMonthDiff(pts[pts.length-1].date,nowS)>0){
    var inv2=0,val2=0;
    ptInvs.forEach(function(i){var s=ptStats(i,ptSim);inv2+=s.invested;val2+=s.val;});
    pts.push({date:nowS,inv:inv2,val:val2});
  }

  if(pts.length<2){
    svg.innerHTML='<text x="400" y="115" text-anchor="middle" fill="#5a6460" font-family="DM Sans,sans-serif" font-size="14">Not enough data to plot chart</text>';
    return;
  }

  var maxV=Math.max.apply(null,pts.map(function(p){return Math.max(p.inv,p.val);}));
  if(maxV<=0) maxV=1;
  maxV=maxV*1.1; // 10% headroom

  function xp(i){return pL+(i/(pts.length-1))*iW;}
  function yp(v){return pT+iH-Math.min(1,v/maxV)*iH;}

  // Paths
  var iPath='',vPath='',vArea='';
  pts.forEach(function(p,i){
    var x=xp(i).toFixed(1),yi=yp(p.inv).toFixed(1),yv=yp(p.val).toFixed(1);
    iPath+=(i===0?'M':'L')+x+' '+yi;
    vPath+=(i===0?'M':'L')+x+' '+yv;
    vArea+=(i===0?'M'+x+' '+(pT+iH)+' L'+x+' '+yv:' L'+x+' '+yv);
  });
  vArea+=' L'+xp(pts.length-1).toFixed(1)+' '+(pT+iH)+' Z';

  // Y-axis labels
  var yLbls='';
  [0,0.25,0.5,0.75,1].forEach(function(f){
    var v=maxV*f,y=yp(v).toFixed(1);
    var lbl=v>=10000000?(v/10000000).toFixed(1)+'Cr':v>=100000?(v/100000).toFixed(1)+'L':v>=1000?(v/1000).toFixed(0)+'K':Math.round(v).toString();
    yLbls+='<text x="'+(pL-6)+'" y="'+(parseFloat(y)+4)+'" text-anchor="end" fill="#6b7a74" font-size="10" font-family="DM Sans,sans-serif">'+lbl+'</text>';
    yLbls+='<line x1="'+pL+'" y1="'+y+'" x2="'+(W-pR)+'" y2="'+y+'" stroke="rgba(255,255,255,.06)" stroke-width="1"/>';
  });

  // X-axis labels
  var xLbls='';
  var lc=Math.min(6,pts.length);
  for(var li=0;li<lc;li++){
    var idx=Math.round(li*(pts.length-1)/(lc-1));
    var lx=xp(idx).toFixed(1);
    var ld=pts[idx].date;
    xLbls+='<text x="'+lx+'" y="'+(H-6)+'" text-anchor="middle" fill="#6b7a74" font-size="10" font-family="DM Sans,sans-serif">'+ld.toLocaleDateString('en-IN',{month:'short',year:'2-digit'})+'</text>';
  }

  // Hover rects
  var hRects=pts.map(function(p,i){
    var x=xp(i),hw=iW/pts.length;
    return '<rect x="'+(x-hw/2).toFixed(1)+'" y="'+pT+'" width="'+hw.toFixed(1)+'" height="'+iH+'" fill="transparent"'+
      ' data-inv="'+p.inv.toFixed(0)+'" data-val="'+p.val.toFixed(0)+'" data-date="'+p.date.toISOString().slice(0,7)+'"'+
      ' onmousemove="ptChartHover(event,this)" onmouseleave="ptChartLeave()"/>';
  }).join('');

  // Chart background
  var bg='<rect x="'+pL+'" y="'+pT+'" width="'+iW+'" height="'+iH+'" rx="4" fill="rgba(255,255,255,.02)"/>';

  // Dots at current value end
  var lastX=xp(pts.length-1).toFixed(1);
  var lastYv=yp(pts[pts.length-1].val).toFixed(1);
  var lastYi=yp(pts[pts.length-1].inv).toFixed(1);
  var dots='<circle cx="'+lastX+'" cy="'+lastYv+'" r="4" fill="#2dce89" stroke="#0d0f0e" stroke-width="2"/>';
  dots+='<circle cx="'+lastX+'" cy="'+lastYi+'" r="3" fill="#4a9eff" stroke="#0d0f0e" stroke-width="2"/>';

  svg.innerHTML=
    '<defs>'+
      '<linearGradient id="ptValGrad2" x1="0" y1="0" x2="0" y2="1">'+
        '<stop offset="0%" stop-color="#2dce89" stop-opacity=".3"/>'+
        '<stop offset="100%" stop-color="#2dce89" stop-opacity=".02"/>'+
      '</linearGradient>'+
      '<linearGradient id="ptInvGrad2" x1="0" y1="0" x2="0" y2="1">'+
        '<stop offset="0%" stop-color="#4a9eff" stop-opacity=".12"/>'+
        '<stop offset="100%" stop-color="#4a9eff" stop-opacity=".02"/>'+
      '</linearGradient>'+
    '</defs>'+
    bg+yLbls+xLbls+
    '<path d="'+vArea+'" fill="url(#ptValGrad2)"/>'+
    '<path d="'+iPath+'" fill="none" stroke="#4a9eff" stroke-width="1.8" stroke-dasharray="5 3"/>'+
    '<path d="'+vPath+'" fill="none" stroke="#2dce89" stroke-width="2.5" stroke-linejoin="round"/>'+
    dots+hRects;
}
function ptChartHover(e,r){
  var inv=parseInt(r.getAttribute('data-inv')),val=parseInt(r.getAttribute('data-val')),date=r.getAttribute('data-date'),pnl=val-inv;
  var tt=document.getElementById('pt-tooltip');
  tt.innerHTML='<div style="font-size:11px;color:#8a9490;margin-bottom:4px;">'+date+'</div><div>Invested: <strong style="color:#4a9eff">'+ptFmt(inv)+'</strong></div><div>Value: <strong style="color:#f0f2f0">'+ptFmt(val)+'</strong></div><div>P&L: <strong style="color:'+(pnl>=0?'#2dce89':'#ff6b6b')+'">'+ptFmt(pnl)+'</strong></div>';
  var wrap=r.closest('.pt-chart-wrap');if(!wrap)return;var wr=wrap.getBoundingClientRect(),x=e.clientX-wr.left,y=e.clientY-wr.top;
  tt.style.left=Math.min(x+12,wr.width-164)+'px';tt.style.top=Math.max(0,y-60)+'px';tt.style.opacity=1;
}
function ptChartLeave(){document.getElementById('pt-tooltip').style.opacity=0;}

// ── Filters & Simulation ──
function ptSetFilter(f,btn){ptFilter=f;document.querySelectorAll('.pt-filter-btn').forEach(function(b){b.classList.remove('active');});btn.classList.add('active');ptRenderList();}
function ptSimulate(n){ptSim+=n;ptSave();ptRenderAll();ptToast('⏩ +'+n+' month'+(n>1?'s':'')+' simulated. Total: +'+ptSim+'m');}
function ptResetSim(){ptSim=0;ptSave();ptRenderAll();ptToast('↩ Reset to today');}

// ── Modal ──
var PT_FUNDS=['Mirae Asset Large Cap Fund','Axis Midcap Fund','Parag Parikh Flexi Cap Fund','HDFC Top 100 Fund','ICICI Pru Bluechip Fund','SBI Small Cap Fund','Kotak Emerging Equity Fund','Nippon India Growth Fund','Canara Robeco Bluechip','DSP Midcap Fund','Quant Active Fund','UTI Nifty 50 Index Fund'];

function ptOpenModal(id){
  ptEditing=id||null;
  var title=document.getElementById('pt-modal-title'),tabs=document.getElementById('pt-type-tabs');
  if(id){
    var inv=ptInvs.find(function(i){return i.id===id;});if(!inv)return;
    ptType=inv.type;title.textContent='Edit Investment';tabs.style.display='none';ptRenderForm(inv);
  }else{
    ptType='sip';title.textContent='Add Investment';tabs.style.display='';
    tabs.querySelectorAll('.pt-type-tab').forEach(function(t,i){t.classList.toggle('active',i===0);});
    ptRenderForm(null);
  }
  document.getElementById('pt-modal-overlay').classList.add('show');
  overlayOpen();
}
function ptCloseModal(){document.getElementById('pt-modal-overlay').classList.remove('show');overlayClose();ptEditing=null;}
function ptHandleModalClick(e){if(e.target===document.getElementById('pt-modal-overlay'))ptCloseModal();}
function ptSetType(t,btn){ptType=t;document.querySelectorAll('.pt-type-tab').forEach(function(b){b.classList.remove('active');});btn.classList.add('active');ptRenderForm(null);}

function ptRenderForm(inv){
  var isSIP=ptType==='sip',today=new Date().toISOString().slice(0,10),v=inv||{};
  var opts=PT_FUNDS.map(function(f){return'<option value="'+f+'"'+(v.name===f?' selected':'')+'>'+f+'</option>';}).join('');
  document.getElementById('pt-form-fields').innerHTML=
    '<div class="pt-form-field"><label>Fund Name</label><input class="pt-form-input" list="pt-fund-list" id="pt-f-name" value="'+ptEsc(v.name||'')+'" placeholder="e.g. Axis Midcap Fund"><datalist id="pt-fund-list">'+opts+'</datalist></div>'+
    (isSIP
      ?'<div class="pt-form-row"><div class="pt-form-field"><label>Monthly SIP (₹)</label><input class="pt-form-input" type="number" id="pt-f-amount" value="'+(v.amount||5000)+'" min="100" step="500"></div><div class="pt-form-field"><label>Duration (months)</label><input class="pt-form-input" type="number" id="pt-f-duration" value="'+(v.duration||60)+'" min="6" max="360"></div></div>'
      :'<div class="pt-form-field"><label>Lumpsum Amount (₹)</label><input class="pt-form-input" type="number" id="pt-f-amount" value="'+(v.amount||100000)+'" min="1000" step="1000"></div>'
    )+
    '<div class="pt-form-row"><div class="pt-form-field"><label>Expected Return (% p.a.)</label><input class="pt-form-input" type="number" id="pt-f-rate" value="'+(v.rate||12)+'" min="1" max="40" step="0.5"></div><div class="pt-form-field"><label>Start Date</label><input class="pt-form-input" type="date" id="pt-f-start" value="'+(v.startDate||today)+'"></div></div>'+
    '<div class="pt-form-hint">'+(isSIP?'SIP compounds monthly at the expected return rate.':'Lumpsum grows via annual compounding.')+'</div>';
}

function ptSaveInvestment(){
  var name=document.getElementById('pt-f-name').value.trim();
  var amount=parseFloat(document.getElementById('pt-f-amount').value);
  var rate=parseFloat(document.getElementById('pt-f-rate').value);
  var start=document.getElementById('pt-f-start').value;
  var durEl=document.getElementById('pt-f-duration');
  var duration=durEl?parseInt(durEl.value):120;
  if(!name||!amount||!rate||!start){ptToast('⚠️ Please fill all fields');return;}
  if(ptEditing){
    var idx=ptInvs.findIndex(function(i){return i.id===ptEditing;});
    if(idx>-1){ptInvs[idx]=Object.assign({},ptInvs[idx],{name,amount,rate,startDate:start,duration});ptToast('✅ Updated');}
  }else{
    ptInvs.push({id:ptUid(),type:ptType,name,amount,rate,startDate:start,duration});ptToast('✅ Investment added');
  }
  ptSave();ptCloseModal();ptRenderAll();
}

function ptDelete(id){
  nwConfirm('Delete this investment?', function(){
    ptInvs=ptInvs.filter(function(i){return i.id!==id;});
    ptSave();ptRenderAll();ptToast('🗑 Deleted');
  });
}

// ── Toast ──
function ptToast(msg){var t=document.getElementById('pt-toast');if(!t)return;t.textContent=msg;t.classList.add('show');setTimeout(function(){t.classList.remove('show');},3000);}

// ── Render All ──
function ptRenderAll(){ptRenderSummary();ptRenderList();ptRenderChart();}
