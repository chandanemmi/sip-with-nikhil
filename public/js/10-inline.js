
// ════════════════════════════════════════
//  NOTIFICATION SYSTEM
// ════════════════════════════════════════
var N_KEY  = 'nw_notifications_v1';
var NS_KEY = 'nw_notif_settings_v1';
var nTab   = 'all';

// ── Default settings ──
var nSettings = {
  dip:true, sip:true, rebalance:true, weekly:false,
  wa:false, waNumber:'', email:false, emailAddr:''
};

// ── Notification templates ──
var N_TEMPLATES = {
  dip: [
    {title:'📉 Market Dip Alert — Act Now!', desc:'Nifty 50 dropped 2.4% today. Historically, dips are great SIP opportunities. Consider a top-up.', icon:'dip'},
    {title:'📉 Sensex Down 1,200 Points', desc:'Markets are correcting. Your portfolio may show short-term losses. Stay invested — your CAGR target remains on track.', icon:'dip'},
    {title:'📉 Mid-cap Index -3.1% Today', desc:'Mid-cap funds in your portfolio are dipping. This could be a rebalancing opportunity.', icon:'dip'},
  ],
  sip: [
    {title:'💳 SIP Debit in 3 Days', desc:'Your monthly SIPs (₹5,000 + ₹3,000) are scheduled for the 1st. Ensure sufficient balance.', icon:'sip'},
    {title:'💳 SIP Successfully Processed', desc:'₹8,000 debited across 2 funds. Units allotted at NAV of the day. Portfolio updated.', icon:'sip'},
    {title:'💳 Missed SIP Alert', desc:'Your Axis Midcap SIP of ₹3,000 could not be processed due to insufficient balance. Please top up.', icon:'sip'},
  ],
  rebalance: [
    {title:'⚖️ Portfolio Rebalance Needed', desc:'Your equity allocation has drifted to 78% (target: 70%). Consider moving 8% to debt funds.', icon:'rebalance'},
    {title:'⚖️ Debt Underweight Alert', desc:'Debt funds now at 12% of portfolio. Your risk profile suggests 20%. Time to rebalance.', icon:'rebalance'},
    {title:'⚖️ Annual Rebalance Reminder', desc:'It\'s been 12 months since your last rebalance. Review your allocation vs targets.', icon:'rebalance'},
  ],
  weekly: [
    {title:'📊 Weekly Portfolio Summary', desc:'This week: Portfolio ↑ 1.2% | Best: Axis Midcap +2.8% | Total Value: see tracker.', icon:'general'},
    {title:'📊 Your Week in Review', desc:'SIP: ₹8,000 invested | Unrealised gain: ₹24,300 | CAGR: 16.4% | 3 funds outperforming.', icon:'general'},
  ],
};

// ── Load / Save ──
function nLoad(){
  try{
    var d=localStorage.getItem(N_KEY);
    var s=localStorage.getItem(NS_KEY);
    if(s) nSettings=Object.assign({},nSettings,JSON.parse(s));
    return d?JSON.parse(d):nGetDefaults();
  }catch(e){return nGetDefaults();}
}
function nGetDefaults(){
  // Seed with some realistic notifications
  var now=Date.now();
  return [
    {id:'n1',type:'dip',title:'📉 Market Dip — Nifty -2.4%',desc:'Markets corrected today. Historically a great time to top-up your SIP. Consider increasing investment.',icon:'dip',time:now-3600000*2,unread:true},
    {id:'n2',type:'sip',title:'💳 SIP Reminder — 3 Days Left',desc:'Your monthly SIPs totalling ₹8,000 are scheduled for the 1st. Ensure adequate balance in your linked account.',icon:'sip',time:now-3600000*5,unread:true},
    {id:'n3',type:'rebalance',title:'⚖️ Rebalance Recommended',desc:'Equity allocation at 76% vs target 70%. Consider shifting ₹12,000 to short-duration debt fund.',icon:'rebalance',time:now-3600000*24,unread:false},
    {id:'n4',type:'sip',title:'💳 SIP Processed Successfully',desc:'₹5,000 invested in Mirae Asset Large Cap. Units: 42.3 at NAV ₹118.21. Portfolio updated.',icon:'sip',time:now-3600000*48,unread:false},
  ];
}
function nSaveList(list){try{localStorage.setItem(N_KEY,JSON.stringify(list));}catch(e){}}
function nSaveSettingsData(){try{localStorage.setItem(NS_KEY,JSON.stringify(nSettings));}catch(e){}}

// ── Count unread ──
function nUnreadCount(list){return list.filter(function(n){return n.unread;}).length;}

// ── Update all bell badges ──
function nUpdateBadges(){
  var list=nLoad(),cnt=nUnreadCount(list);
  ['nav-notif-badge','dash-notif-badge'].forEach(function(id){
    var el=document.getElementById(id);
    if(!el)return;
    el.textContent=cnt>9?'9+':String(cnt);
    el.classList.toggle('show',cnt>0);
  });
}

// ── Open / Close panel ──
function openNotifPanel(){
  var overlay=document.getElementById('notif-overlay');
  overlay.classList.add('show');
  overlayOpen();
  nRenderList();
  nLoadSettingsUI();
}
function closeNotifPanel(){
  document.getElementById('notif-overlay').classList.remove('show');
  document.getElementById('notif-settings-panel').classList.remove('show');
  overlayClose();
}

// ── Tabs ──
function nSetTab(tab,btn){
  nTab=tab;
  document.querySelectorAll('.notif-tab').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  nRenderList();
}

// ── Render notification list ──
function nRenderList(){
  var list=nLoad();
  var filtered=nTab==='all'?list:list.filter(function(n){return n.type===nTab;});
  var container=document.getElementById('notif-list');
  if(!filtered.length){
    container.innerHTML='<div class="notif-empty"><div class="notif-empty-icon">🔔</div><p>No '+(nTab==='all'?'':''+nTab+' ')+'notifications yet.<br>Use Test Alerts in Settings to preview.</p></div>';
    return;
  }
  container.innerHTML=filtered.map(function(n){
    var age=nTimeAgo(n.time);
    return '<div class="notif-item'+(n.unread?' unread':'')+'" onclick="nMarkRead(\''+n.id+'\')">'+
      '<div class="notif-icon-wrap '+n.icon+'">'+nIcon(n.icon)+'</div>'+
      '<div class="notif-body">'+
        '<div class="notif-item-title">'+nEsc(n.title)+'</div>'+
        '<div class="notif-item-desc">'+nEsc(n.desc)+'</div>'+
        '<div class="notif-item-time">'+age+'</div>'+
      '</div>'+
      '<button class="notif-del-btn" onclick="nDelete(event,\''+n.id+'\')">✕</button>'+
    '</div>';
  }).join('');
}
function nIcon(type){
  if(type==='dip') return '📉';
  if(type==='sip') return '💳';
  if(type==='rebalance') return '⚖️';
  return '📊';
}
function nTimeAgo(ts){
  var diff=Date.now()-ts,m=Math.floor(diff/60000),h=Math.floor(m/60),d=Math.floor(h/24);
  if(m<1)return'Just now';if(m<60)return m+'m ago';if(h<24)return h+'h ago';return d+'d ago';
}
var nEsc = function(s){ return escHtml(s); };

// ── Mark read / delete ──
function nMarkRead(id){
  var list=nLoad();
  list.forEach(function(n){if(n.id===id)n.unread=false;});
  nSaveList(list);nRenderList();nUpdateBadges();
}
function nMarkAllRead(){
  var list=nLoad();
  list.forEach(function(n){n.unread=false;});
  nSaveList(list);nRenderList();nUpdateBadges();
}
function nDelete(e,id){
  e.stopPropagation();
  var list=nLoad().filter(function(n){return n.id!==id;});
  nSaveList(list);nRenderList();nUpdateBadges();
}

// ── Add new notification ──
function nAdd(type,title,desc,icon){
  var list=nLoad();
  list.unshift({id:'n'+Date.now(),type:type,title:title,desc:desc,icon:icon||type,time:Date.now(),unread:true});
  if(list.length>50)list=list.slice(0,50); // cap
  nSaveList(list);
  nUpdateBadges();
  nShowToast('🔔 '+title);
  // Dispatch WhatsApp / email if enabled
  if(nSettings.wa&&nSettings.waNumber) nSendWA(title,desc);
  if(nSettings.email&&nSettings.emailAddr) nSendEmail(title,desc);
}

// ── WhatsApp alert simulation ──
function nSendWA(title,desc){
  var num=nSettings.waNumber.replace(/\D/g,'');
  if(!num){return;}
  var msg=encodeURIComponent('🔔 *Nikhil.Wealth Alert*\n\n*'+title+'*\n'+desc+'\n\n_Tap to open your portfolio: nikhil.wealth_');
  // In production: call your WhatsApp Business API here
  // For demo: open wa.me link
  showDemoToast('📱 WhatsApp alert sent to '+nSettings.waNumber);
  console.log('%c[NikhilWealth] WhatsApp alert → wa.me/'+num, 'color:#25D366;font-size:14px;font-weight:bold;');
  // Optionally open: window.open('https://wa.me/'+num+'?text='+msg,'_blank');
}

// ── Email alert simulation ──
function nSendEmail(title,desc){
  // In production: call your backend email API (SendGrid / Nodemailer etc.)
  showDemoToast('📧 Email alert sent to '+nSettings.emailAddr);
  console.log('%c[NikhilWealth] Email alert → '+nSettings.emailAddr, 'color:#4a9eff;font-size:14px;font-weight:bold;');
}

// ── Simulate test alerts ──
function nSimulate(type){
  if(!nSettings[type]&&type!=='weekly'){
    nShowToast('⚠️ '+type+' alerts are disabled. Enable in settings first.');return;
  }
  var tpls=N_TEMPLATES[type]||N_TEMPLATES.dip;
  var tpl=tpls[Math.floor(Math.random()*tpls.length)];
  nAdd(type==='weekly'?'general':type,tpl.title,tpl.desc,tpl.icon);
  if(document.getElementById('notif-list')) nRenderList();
  nShowToast('✅ Test '+type+' alert fired!');
}

// ── Settings UI ──
function nOpenSettings(){
  nLoadSettingsUI();
  document.getElementById('notif-settings-panel').classList.add('show');
}
function nCloseSettings(){
  document.getElementById('notif-settings-panel').classList.remove('show');
}
function nLoadSettingsUI(){
  var s=nSettings;
  var cb=function(id,val){var el=document.getElementById(id);if(el)el.checked=!!val;};
  cb('ns-dip',s.dip);cb('ns-sip',s.sip);cb('ns-rebalance',s.rebalance);cb('ns-weekly',s.weekly);
  cb('ns-wa',s.wa);cb('ns-email',s.email);
  var waF=document.getElementById('ns-wa-field'),emF=document.getElementById('ns-email-field');
  if(waF)waF.style.display=s.wa?'':'none';
  if(emF)emF.style.display=s.email?'':'none';
  var waI=document.getElementById('ns-wa-number'),emI=document.getElementById('ns-email-addr');
  if(waI)waI.value=s.waNumber||'';
  if(emI)emI.value=s.emailAddr||'';
}
function nToggleWA(cb){
  var f=document.getElementById('ns-wa-field');
  if(f)f.style.display=cb.checked?'':'none';
}
function nToggleEmail(cb){
  var f=document.getElementById('ns-email-field');
  if(f)f.style.display=cb.checked?'':'none';
}
function nSaveSettings(){
  var g=function(id){var e=document.getElementById(id);return e?e.checked:false;};
  var v=function(id){var e=document.getElementById(id);return e?e.value.trim():'';};
  nSettings={
    dip:g('ns-dip'),sip:g('ns-sip'),rebalance:g('ns-rebalance'),weekly:g('ns-weekly'),
    wa:g('ns-wa'),waNumber:v('ns-wa-number'),
    email:g('ns-email'),emailAddr:v('ns-email-addr')
  };
  nSaveSettingsData();
  nCloseSettings();
  nShowToast('✅ Notification settings saved');
}

// ── Toast (uses existing showDemoToast if available) ──
function nShowToast(msg){
  if(typeof showDemoToast==='function'){showDemoToast(msg);return;}
  var t=document.createElement('div');
  t.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#1a1a1a;color:white;padding:10px 20px;border-radius:20px;font-size:13px;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25);transition:opacity .4s;white-space:nowrap;max-width:90vw;text-align:center;';
  t.textContent=msg;document.body.appendChild(t);
  setTimeout(function(){t.style.opacity='0';setTimeout(function(){t.remove();},400);},3500);
}

// ── Auto-generate smart notifications based on portfolio data ──
function nAutoCheck(){
  // Guard: only fire once per calendar day per browser session
  var today = new Date().toISOString().slice(0,10);
  var lastCheck = '';
  try { lastCheck = sessionStorage.getItem('nw_autocheck_date')||''; } catch(e){}
  if(lastCheck === today) return;
  try { sessionStorage.setItem('nw_autocheck_date', today); } catch(e){}

  var list=nLoad();
  var now=Date.now();
  // Prevent duplicates: check titles of notifications from last 12 hours
  var recent=list.filter(function(n){return now-n.time<43200000;}).map(function(n){return n.title;});

  // SIP reminder: fire near month-end/start if enabled
  if(nSettings.sip){
    var day=new Date().getDate();
    if(day>=28||day<=3){
      var key='💳 SIP Debit Coming Up';
      if(recent.indexOf(key)===-1){
        nAdd('sip',key,'Your SIPs are due in the next few days. Ensure your account has sufficient balance for seamless processing.','sip');
      }
    }
  }
  // Market dip: 25% daily chance to keep the demo feeling live
  if(nSettings.dip && Math.random()<0.25){
    var dipKey='📉 Market Movement Alert';
    if(recent.indexOf(dipKey)===-1){
      var drops=['-1.8%','-2.1%','-2.6%','-1.5%','+2.3% Recovery'];
      var d=drops[Math.floor(Math.random()*drops.length)];
      var isUp=d.indexOf('+')===0;
      nAdd('dip', isUp?'📈 Market Recovery Alert':'📉 Market Movement Alert',
        'Nifty 50 moved '+d+' in today\'s session. '+(isUp?'A good day for SIP investors!':'Review your portfolio and consider if a top-up aligns with your goals.'),'dip');
    }
  }
}

