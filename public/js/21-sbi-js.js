
/* ── Shared: SIP + full withdrawal result view ── */
function fwHtml(plans,P,sel,tfn){
  var card=function(l,v,c){return '<div class="res-card"><div class="res-label">'+l+'</div><div class="res-value'+(c?' '+c:'')+'" style="font-size:1.05rem;">'+v+'</div></div>';};
  var h='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">';
  plans.forEach(function(p,i){var R=p.R,gain=R.corpus-R.inv,net=R.corpus-R.tax;
    h+='<div style="border:2px solid '+(i===sel?p.c:'#dfe6e0')+';border-radius:14px;padding:.9rem;background:'+p.bg+';"><div style="font-weight:800;color:'+p.tc+';margin-bottom:.5rem;">'+p.title+'<br><span style="font-weight:600;font-size:12px;opacity:.8;">Everything is withdrawn at the end of year '+P.start+'</span></div><div class="results results-2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));">'
     +card('Total invested',fmt(R.inv))+card('Fund value (full withdrawal)',fmt(R.corpus))+card('Total gain',fmt(gain),'green')+card('Tax on withdrawal',p.taxed?fmt(R.tax):'₹0 (zero tax)',p.taxed?'red':'green')+card('You receive in hand',fmt(net),'green')+card('Money multiple',(R.inv?(net/R.inv).toFixed(2):'0')+'×')
     +'</div>'+p.note+'</div>';});
  h+='</div>';
  var p=plans[sel]||plans[0],R=p.R,th='padding:8px 10px;';
  h+='<div style="display:flex;gap:6px;margin:1.2rem 0 .6rem;align-items:center;flex-wrap:wrap;"><b style="font-size:14px;">📋 Year-by-year</b>';
  if(plans.length>1)plans.forEach(function(q,i){h+='<button type="button" class="tu-seg'+(i===sel?' on':'')+'" style="flex:0 0 auto" onclick="'+tfn+'('+q.pl+')">'+q.pl+'% plan</button>';});
  h+='</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;min-width:'+(p.db?600:520)+'px;"><thead><tr style="background:#f3f4f6;text-align:right;"><th style="'+th+'text-align:left;">Year</th><th style="'+th+'">Invested this year</th><th style="'+th+'">Total invested</th><th style="'+th+'">Fund value</th>'+(p.db?'<th style="'+th+'">Death benefit</th>':'')+(p.taxed?'<th style="'+th+'">Tax</th>':'')+'<th style="'+th+'">In hand</th></tr></thead><tbody>'
   +R.rows.map(function(x,i){var last=i===R.rows.length-1,fv=last?R.corpus:x.fund;
     return '<tr style="border-bottom:1px solid #f3f4f6;text-align:right;'+(last?'background:#e8f2ed;font-weight:700;':(i%2?'background:#fafafa;':''))+'"><td style="'+th+'text-align:left;font-weight:500;">Yr '+x.y+(last?' · withdraw all':'')+'</td><td style="'+th+'">'+(x.yi>0?fmt(x.yi):'—')+'</td><td style="'+th+'">'+fmt(x.inv)+'</td><td style="'+th+'">'+fmt(fv)+'</td>'+(p.db?'<td style="'+th+'">'+(x.db!=null&&!last?fmt(x.db):'—')+'</td>':'')+(p.taxed?'<td style="'+th+'">'+(last?fmt(x.tax):'—')+'</td>':'')+'<td style="'+th+'">'+(last?fmt(R.corpus-R.tax):'—')+'</td></tr>';}).join('')
   +'</tbody></table></div><div style="font-size:12px;color:#52635d;margin-top:.7rem;">Illustration only. Returns are not guaranteed; tax rules can change.</div>';
  return h;
}
/* ── SBI Plan Calculator: SIP/Yearly/Daily investing + SWP / lump-sum / yearly / monthly withdrawals; 10% (tax-free + death benefit) vs 12% (taxable) ── */
var SBI_SC=[
 {k:'sipswp',t:'SIP + SWP',inv:'sip',wd:'M',amtL:'Monthly SIP',wdL:'Monthly withdrawal (SWP)'},
 {k:'siplump',t:'SIP + Lump-sum withdrawal',inv:'sip',wd:'L',amtL:'Monthly SIP',wdL:'Lump-sum withdrawal'},
 {k:'sipfull',t:'SIP + Full withdrawal',inv:'sip',wd:'F',amtL:'Monthly SIP',wdL:'Full withdrawal'},
 {k:'ylyw',t:'Yearly lump-sum + Yearly withdrawal',inv:'yearly',wd:'Y',amtL:'Yearly investment',wdL:'Yearly withdrawal'},
 {k:'ylmw',t:'Yearly lump-sum + Monthly withdrawal',inv:'yearly',wd:'M',amtL:'Yearly investment',wdL:'Monthly withdrawal'},
 {k:'daily',t:'Daily SIP (22 days a month) + withdrawal',inv:'daily',wd:'Y',amtL:'Daily SIP (22 days a month)',wdL:'Withdrawal',pick:1}
];
var SBI_V={top:0,amt:10000,inv:10,start:10,wdy:10,wd:20000,every:0,mult:10,tax:12.5,ex:125000,pick:'Y',wm:'p',wp:7,wr:8},SBI_I=0,SBI_PLAN=10,SBI_TOUCH=0;
var SBI_DEF={sip:{amt:10000,wd:20000},yearly:{amt:120000,wd:300000},daily:{amt:500,wd:300000}};
function sbiF(k,label,min,max,step,pre,suf,wide){var v=SBI_V[k];return '<div class="slider-row"><div class="slider-label"><span>'+label+'</span><span class="slider-val">'+(pre?'<span class="slider-val-prefix">'+pre+'</span>':'')+'<input class="slider-num-input'+(wide?' wide':'')+'" type="number" id="sbi-'+k+'-n" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'" oninput="syncSliderFromInput(\'sbi-'+k+'\',\'sbi-'+k+'-n\','+min+','+max+');sbiCalc(\''+k+'\');">'+(suf?'<span class="slider-val-suffix">'+suf+'</span>':'')+'</span></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" oninput="syncInputFromSlider(\'sbi-'+k+'\',\'sbi-'+k+'-n\');sbiCalc(\''+k+'\');" id="sbi-'+k+'"></div>';}
function sbiSc(i){SBI_I=i;SBI_V.top=0;var s=SBI_SC[i],d=SBI_DEF[s.inv];SBI_V.amt=d.amt;SBI_V.wd=s.wd==='L'?1000000:(s.wd==='M'&&s.inv!=='sip'?25000:d.wd);if(s.pick)SBI_V.pick='Y';sbiRender();sbiCalc();}
function sbiPick(m){SBI_V.pick=m;SBI_V.wd=m==='M'?25000:300000;sbiRender();sbiCalc();}
function sbiWm(m){SBI_V.wm=m;sbiRender();sbiCalc();}
function sbiPlan(p){SBI_PLAN=p;sbiCalc();}
function sbiRender(){
  var s=SBI_SC[SBI_I],h='';
  document.getElementById('sbi-scn').innerHTML=SBI_SC.map(function(x,i){return '<button type="button" class="tu-seg'+(i===SBI_I?' on':'')+'" onclick="sbiSc('+i+')">'+x.t+'</button>';}).join('');
  var wdMode=s.pick?SBI_V.pick:s.wd;
  if(s.pick)h+='<div style="display:flex;gap:6px;margin:0 0 .9rem;"><button type="button" class="tu-seg'+(SBI_V.pick==='Y'?' on':'')+'" onclick="sbiPick(\'Y\')">Yearly withdrawal</button><button type="button" class="tu-seg'+(SBI_V.pick==='M'?' on':'')+'" onclick="sbiPick(\'M\')">Monthly withdrawal</button></div>';
  h+=sbiF('amt',s.amtL,s.inv==='daily'?100:1000,s.inv==='yearly'?5000000:(s.inv==='daily'?20000:500000),s.inv==='daily'?50:(s.inv==='yearly'?10000:1000),'₹','',s.inv==='yearly');
  h+=sbiF('inv','Investing for',1,40,1,'','yrs');
  h+=sbiF('top',s.inv==='yearly'?'Top-up: added to the yearly amount every year':(s.inv==='daily'?'Top-up: added to the daily SIP every year':'Top-up: added to the monthly SIP every year'),0,s.inv==='yearly'?1000000:(s.inv==='daily'?2000:50000),s.inv==='yearly'?5000:(s.inv==='daily'?50:500),'₹','',s.inv==='yearly');
  h+=sbiF('start',s.wd==='F'?'Withdraw everything at the end of year':'Withdrawals start after year',1,60,1,'','yr');
  if(s.wd!=='F'){
  var wl=s.pick?(wdMode==='M'?'Monthly withdrawal':'Yearly withdrawal'):s.wdL;
  h+='<div style="display:flex;gap:6px;margin:0 0 .6rem;"><button type="button" class="tu-seg'+(SBI_V.wm==='p'?' on':'')+'" onclick="sbiWm(\'p\')">Withdraw % of corpus</button><button type="button" class="tu-seg'+(SBI_V.wm==='a'?' on':'')+'" onclick="sbiWm(\'a\')">Fixed ₹ amount</button></div>';
  if(SBI_V.wm==='p')h+=sbiF('wp',(wdMode==='L'?'Each lump-sum':(wdMode==='M'?'Yearly withdrawal, paid monthly':'Yearly withdrawal'))+' = % of corpus at start',1,30,0.5,'','%');
  else h+=sbiF('wd',wl,1000,wdMode==='L'?20000000:(wdMode==='M'?500000:5000000),wdMode==='L'?50000:(wdMode==='M'?1000:10000),'₹','',1);
  if(wdMode==='L')h+=sbiF('every','Repeat lump-sum every (0 = only once)',0,20,1,'','yrs');
  h+=sbiF('wdy',wdMode==='L'?'Keep the fund running for':'Withdrawal period',1,40,1,'','yrs');
  }
  document.getElementById('sbi-fields').innerHTML=h;
  document.getElementById('sbi-adv-fields').innerHTML=sbiF('mult','Death benefit multiple (× yearly premium)',1,25,1,'','×')+sbiF('tax','Tax on gains (12% option)',0,30,0.5,'','%')+sbiF('ex','Tax-free gains each year (12% option)',0,500000,5000,'₹','',1);
}
function sbiRun(rate,taxed,P,s){
  var rm=Math.pow(1+rate,1/12)-1,rw=Math.pow(1+P.wr/100,1/12)-1,corpus=null,wAmt=P.wd,wdM=s.pick?P.pick:s.wd,T=(s.wd==='F'?P.start:Math.max(P.inv,P.start)+P.wdy),fund=0,inv=0,cost=0,wdT=0,taxT=0,yw=0,yg=0,rows=[],gone=0;
  var prem=s.inv==='sip'?P.amt*12:(s.inv==='daily'?P.amt*22*12:P.amt);
  for(var m=0;m<T*12;m++){
    var y=Math.floor(m/12),mi=m%12,c=0;
    var am=P.amt+P.top*y;if(y<P.inv){if(s.inv==='sip')c=am;else if(s.inv==='daily')c=am*22;else if(mi===0)c=am;}
    if(m===P.start*12&&corpus===null&&wdM!=='F'){corpus=fund;if(P.wm==='p'){var an=corpus*P.wp/100;wAmt=wdM==='M'?an/12:an;}}
    fund+=c;inv+=c;cost+=c;fund*=1+(m>=P.start*12?rw:rm);
    var w=0;
    if(wdM==='F'){if(m===T*12-1){corpus=fund;w=fund;wAmt=fund;}}
    else if(y>=P.start&&y<P.start+P.wdy){
      if(wdM==='M')w=wAmt;
      else if(mi===11&&wdM==='Y')w=wAmt;
      else if(mi===11&&wdM==='L'&&(P.every>0?((y-P.start)%P.every===0):y===P.start))w=wAmt;
    }
    if(w>0){w=Math.min(w,fund);if(w<wAmt-0.5&&!gone)gone=y+1;
      if(fund>0){var b=Math.min(1,cost/fund),cr=w*b;yg+=w-cr;cost-=cr;}
      fund-=w;wdT+=w;yw+=w;}
    if(mi===11){var pr=(P.amt+P.top*y)*(s.inv==='sip'?12:(s.inv==='daily'?22*12:1)),tx=taxed?Math.max(0,yg-P.ex)*P.tax/100:0;taxT+=tx;
      rows.push({y:y+1,yi:(y<P.inv?pr:0),inv:inv,w:yw,tax:tx,fund:fund,db:(!taxed&&y<P.inv)?Math.max(P.mult*pr,fund):(!taxed?fund:null)});yw=0;yg=0;}
  }
  var unreal=Math.max(0,fund-cost),finalTax=taxed?Math.max(0,unreal-P.ex)*P.tax/100:0;
  return {corpus:corpus||0,wAmt:wAmt,rows:rows,inv:inv,wd:wdT,tax:taxT,fund:fund,finalTax:finalTax,gone:gone,prem:prem,T:T};
}
function sbiCalc(k){
  var P={};['top','amt','inv','start','wd','wp','wr','every','wdy','mult','tax','ex'].forEach(function(x){var e=document.getElementById('sbi-'+x+'-n');P[x]=e?(parseFloat(e.value)||0):SBI_V[x];SBI_V[x]=P[x];});
  if(k==='start')SBI_TOUCH=1;
  if(k==='inv'&&!SBI_TOUCH){SBI_V.start=P.start=P.inv;var se=document.getElementById('sbi-start-n'),ss=document.getElementById('sbi-start');if(se){se.value=P.inv;ss.value=P.inv;}}
  P.wr=8;P.pick=SBI_V.pick;P.wm=SBI_V.wm;P.inv=Math.max(1,P.inv);P.wdy=Math.max(1,P.wdy);P.start=Math.max(1,P.start);P.every=Math.max(0,Math.round(P.every));
  var s=SBI_SC[SBI_I],A=sbiRun(0.10,false,P,s),B=sbiRun(0.12,true,P,s);
  if(s.wd==='F'){document.getElementById('sbi-out').innerHTML=fwHtml([{R:A,taxed:false,c:'#00B5EF',bg:'#effaff',tc:'#0a8fc0',pl:10,title:'10% CAGR · Tax-free · Death benefit while invested',note:'<div style="margin-top:.6rem;font-size:12.5px;color:#1d1a52;background:#d9f2fc;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">🛡️ <b>Death benefit</b> while you invest: '+P.mult+'× yearly premium ('+fmt(P.mult*A.prem)+') or the fund value, whichever is higher. Zero tax on the full withdrawal.</div>',db:1},{R:B,taxed:true,c:'#29206F',bg:'#f3f2fb',tc:'#29206F',pl:12,title:'12% CAGR · Taxable · No death benefit',note:'<div style="margin-top:.6rem;font-size:12.5px;color:#29206F;background:#e4e2f5;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">Tax at '+P.tax+'% on gains above '+fmt(P.ex)+' in the year you withdraw.</div>'}],P,SBI_PLAN===10?0:1,'sbiPlan');return;}
  var yrs=function(r){return r.gone?'<div style="font-size:11.5px;color:#b45309;margin-top:4px;">⚠ Fund runs out in year '+r.gone+'</div>':'';};
  var card=function(l,v,cl){return '<div class="res-card"><div class="res-label">'+l+'</div><div class="res-value'+(cl?' '+cl:'')+'" style="font-size:1.05rem;">'+v+'</div></div>';};
  var db1=A.rows[0]?A.rows[0].db:0,dbEnd=A.rows[Math.min(P.inv,A.rows.length)-1];
  var h='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">'
   +'<div style="border:2px solid '+(SBI_PLAN===10?'#00B5EF':'#dfe6e0')+';border-radius:14px;padding:.9rem;background:#effaff;"><div style="font-weight:800;color:#0a8fc0;margin-bottom:.5rem;">10% CAGR while investing · Tax-free · Death benefit<br><span style="font-weight:600;font-size:12px;opacity:.85">Fixed 8% CAGR while withdrawing</span></div><div class="results results-2" style="grid-template-columns:1fr 1fr;">'
   +card('Total invested',fmt(A.inv))+card('Corpus when withdrawals start',fmt(A.corpus))+card('Each '+((s.pick?P.pick:s.wd)==='M'?'month':'withdrawal')+' you take',fmt(A.wAmt))+card('Total withdrawn',fmt(A.wd))+card('Tax paid','₹0 (zero tax)','green')+card('Fund value at end',fmt(A.fund),'green')+'</div>'
   +'<div style="margin-top:.6rem;font-size:12.5px;color:#1d1a52;background:#d9f2fc;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">🛡️ <b>Death benefit:</b> '+P.mult+'× yearly premium ('+fmt(P.mult*A.prem)+') or the fund value, whichever is higher, while investing (first '+P.inv+' yrs). After that, the fund value is paid. Year 1: <b>'+fmt(db1)+'</b>'+(dbEnd?' · Year '+dbEnd.y+': <b>'+fmt(dbEnd.db)+'</b>':'')+'</div>'+yrs(A)+'</div>'
   +'<div style="border:2px solid '+(SBI_PLAN===12?'#29206F':'#dfe6e0')+';border-radius:14px;padding:.9rem;background:#f3f2fb;"><div style="font-weight:800;color:#29206F;margin-bottom:.5rem;">12% CAGR while investing · Taxable · No death benefit<br><span style="font-weight:600;font-size:12px;opacity:.85">Fixed 8% CAGR while withdrawing</span></div><div class="results results-2" style="grid-template-columns:1fr 1fr;">'
   +card('Total invested',fmt(B.inv))+card('Corpus when withdrawals start',fmt(B.corpus))+card('Each '+((s.pick?P.pick:s.wd)==='M'?'month':'withdrawal')+' you take',fmt(B.wAmt))+card('Total withdrawn (gross)',fmt(B.wd))+card('Tax on withdrawals',fmt(B.tax),'red')+card('Net withdrawn',fmt(B.wd-B.tax),'green')+card('Fund value at end',fmt(B.fund),'green')+card('Value after tax if redeemed',fmt(B.fund-B.finalTax),'green')+'</div>'
   +'<div style="margin-top:.6rem;font-size:12.5px;color:#29206F;background:#e4e2f5;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">Tax at '+P.tax+'% on gains above '+fmt(P.ex)+' a year. Closing-value tax if fully redeemed: <b>'+fmt(B.finalTax)+'</b>. No death benefit under this option.</div>'+yrs(B)+'</div></div>';
  var R=SBI_PLAN===10?A:B,th='padding:8px 10px;';
  h+='<div style="display:flex;gap:6px;margin:1.2rem 0 .6rem;align-items:center;flex-wrap:wrap;"><b style="font-size:14px;">📋 Year-by-year</b><button type="button" class="tu-seg'+(SBI_PLAN===10?' on':'')+'" style="flex:0 0 auto" onclick="sbiPlan(10)">10% plan</button><button type="button" class="tu-seg'+(SBI_PLAN===12?' on':'')+'" style="flex:0 0 auto" onclick="sbiPlan(12)">12% plan</button></div>'
   +'<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;min-width:'+(SBI_PLAN===10?600:640)+'px;"><thead><tr style="background:#f3f4f6;text-align:right;"><th style="'+th+'text-align:left;">Year</th><th style="'+th+'">Invested this year</th><th style="'+th+'">Total invested</th><th style="'+th+'">Withdrawn</th>'+(SBI_PLAN===12?'<th style="'+th+'">Tax</th>':'')+'<th style="'+th+'">Fund value</th>'+(SBI_PLAN===10?'<th style="'+th+'">Death benefit</th>':'')+'</tr></thead><tbody>'
   +R.rows.map(function(x,i){return '<tr style="border-bottom:1px solid #f3f4f6;text-align:right;'+(i%2?'background:#fafafa;':'')+'"><td style="'+th+'text-align:left;font-weight:500;">Yr '+x.y+'</td><td style="'+th+'">'+(x.yi>0?fmt(x.yi):'—')+'</td><td style="'+th+'">'+fmt(x.inv)+'</td><td style="'+th+'color:#b45309;">'+(x.w>0?fmt(x.w):'—')+'</td>'+(SBI_PLAN===12?'<td style="'+th+'color:#b91c1c;">'+(x.tax>0?fmt(x.tax):'—')+'</td>':'')+'<td style="'+th+'font-weight:600;color:#29206F;">'+fmt(x.fund)+'</td>'+(SBI_PLAN===10?'<td style="'+th+'">'+fmt(x.db)+'</td>':'')+'</tr>';}).join('')+'</tbody></table></div>';
  document.getElementById('sbi-out').innerHTML=h;
}
sbiRender();sbiCalc();
