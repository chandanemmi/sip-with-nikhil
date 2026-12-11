
/* ── LIC Plan Calculator: same five modes, fixed 8% CAGR, taxable, no life cover ── */
var LIC_SC=[
 {k:'sipswp',t:'SIP + SWP',inv:'sip',wd:'M',amtL:'Monthly SIP',wdL:'Monthly withdrawal (SWP)'},
 {k:'siplump',t:'SIP + Lump-sum withdrawal',inv:'sip',wd:'L',amtL:'Monthly SIP',wdL:'Lump-sum withdrawal'},
 {k:'sipfull',t:'SIP + Full withdrawal',inv:'sip',wd:'F',amtL:'Monthly SIP',wdL:'Full withdrawal'},
 {k:'ylyw',t:'Yearly lump-sum + Yearly withdrawal',inv:'yearly',wd:'Y',amtL:'Yearly investment',wdL:'Yearly withdrawal'},
 {k:'ylmw',t:'Yearly lump-sum + Monthly withdrawal',inv:'yearly',wd:'M',amtL:'Yearly investment',wdL:'Monthly withdrawal'},
 {k:'daily',t:'Daily SIP (22 days a month) + withdrawal',inv:'daily',wd:'Y',amtL:'Daily SIP (22 days a month)',wdL:'Withdrawal',pick:1}
];
var LIC_V={top:0,amt:10000,inv:10,start:10,wdy:10,wd:20000,every:0,mult:0,tax:12.5,ex:125000,pick:'Y',wm:'p',wp:7,wr:8,ar:8},LIC_I=0,LIC_PLAN=8,LIC_TOUCH=0;
var LIC_DEF={sip:{amt:10000,wd:20000},yearly:{amt:120000,wd:300000},daily:{amt:500,wd:300000}};
function licF(k,label,min,max,step,pre,suf,wide){var v=LIC_V[k];return '<div class="slider-row"><div class="slider-label"><span>'+label+'</span><span class="slider-val">'+(pre?'<span class="slider-val-prefix">'+pre+'</span>':'')+'<input class="slider-num-input'+(wide?' wide':'')+'" type="number" id="lic-'+k+'-n" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'" oninput="syncSliderFromInput(\'lic-'+k+'\',\'lic-'+k+'-n\','+min+','+max+');licCalc(\''+k+'\');">'+(suf?'<span class="slider-val-suffix">'+suf+'</span>':'')+'</span></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" oninput="syncInputFromSlider(\'lic-'+k+'\',\'lic-'+k+'-n\');licCalc(\''+k+'\');" id="lic-'+k+'"></div>';}
function licSc(i){LIC_I=i;LIC_V.top=0;var s=LIC_SC[i],d=LIC_DEF[s.inv];LIC_V.amt=d.amt;LIC_V.wd=s.wd==='L'?1000000:(s.wd==='M'&&s.inv!=='sip'?25000:d.wd);if(s.pick)LIC_V.pick='Y';licRender();licCalc();}
function licPick(m){LIC_V.pick=m;LIC_V.wd=m==='M'?25000:300000;licRender();licCalc();}
function licWm(m){LIC_V.wm=m;licRender();licCalc();}
function licPlan(p){LIC_PLAN=p;licCalc();}
function licRender(){
  var s=LIC_SC[LIC_I],h='';
  document.getElementById('lic-scn').innerHTML=LIC_SC.map(function(x,i){return '<button type="button" class="tu-seg'+(i===LIC_I?' on':'')+'" onclick="licSc('+i+')">'+x.t+'</button>';}).join('');
  var wdMode=s.pick?LIC_V.pick:s.wd;
  if(s.pick)h+='<div style="display:flex;gap:6px;margin:0 0 .9rem;"><button type="button" class="tu-seg'+(LIC_V.pick==='Y'?' on':'')+'" onclick="licPick(\'Y\')">Yearly withdrawal</button><button type="button" class="tu-seg'+(LIC_V.pick==='M'?' on':'')+'" onclick="licPick(\'M\')">Monthly withdrawal</button></div>';
  h+=licF('amt',s.amtL,s.inv==='daily'?100:1000,s.inv==='yearly'?5000000:(s.inv==='daily'?20000:500000),s.inv==='daily'?50:(s.inv==='yearly'?10000:1000),'₹','',s.inv==='yearly');
  h+=licF('inv','Investing for',1,40,1,'','yrs');
  h+=licF('top',s.inv==='yearly'?'Top-up: added to the yearly amount every year':(s.inv==='daily'?'Top-up: added to the daily SIP every year':'Top-up: added to the monthly SIP every year'),0,s.inv==='yearly'?1000000:(s.inv==='daily'?2000:50000),s.inv==='yearly'?5000:(s.inv==='daily'?50:500),'₹','',s.inv==='yearly');
  h+=licF('start',s.wd==='F'?'Withdraw everything at the end of year':'Withdrawals start after year',1,60,1,'','yr');
  if(s.wd!=='F'){
  var wl=s.pick?(wdMode==='M'?'Monthly withdrawal':'Yearly withdrawal'):s.wdL;
  h+='<div style="display:flex;gap:6px;margin:0 0 .6rem;"><button type="button" class="tu-seg'+(LIC_V.wm==='p'?' on':'')+'" onclick="licWm(\'p\')">Withdraw % of corpus</button><button type="button" class="tu-seg'+(LIC_V.wm==='a'?' on':'')+'" onclick="licWm(\'a\')">Fixed ₹ amount</button></div>';
  if(LIC_V.wm==='p')h+=licF('wp',(wdMode==='L'?'Each lump-sum':(wdMode==='M'?'Yearly withdrawal, paid monthly':'Yearly withdrawal'))+' = % of corpus at start',1,30,0.5,'','%');
  else h+=licF('wd',wl,1000,wdMode==='L'?20000000:(wdMode==='M'?500000:5000000),wdMode==='L'?50000:(wdMode==='M'?1000:10000),'₹','',1);
  if(wdMode==='L')h+=licF('every','Repeat lump-sum every (0 = only once)',0,20,1,'','yrs');
  h+=licF('wdy',wdMode==='L'?'Keep the fund running for':'Withdrawal period',1,40,1,'','yrs');
  }
  document.getElementById('lic-fields').innerHTML=h;
  document.getElementById('lic-adv-fields').innerHTML=licF('ar','Fixed return while investing',4,12,0.5,'','%')+licF('tax','Tax on gains',0,30,0.5,'','%')+licF('ex','Tax-free gains each year',0,500000,5000,'₹','',1);
}
function licRun(rate,taxed,P,s){
  var rm=Math.pow(1+P.ar/100,1/12)-1,rw=Math.pow(1+P.wr/100,1/12)-1,corpus=null,wAmt=P.wd,wdM=s.pick?P.pick:s.wd,T=(s.wd==='F'?P.start:Math.max(P.inv,P.start)+P.wdy),fund=0,inv=0,cost=0,wdT=0,taxT=0,yw=0,yg=0,rows=[],gone=0;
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
function licCalc(k){
  var P={};['top','amt','inv','start','wd','wp','wr','ar','every','wdy','mult','tax','ex'].forEach(function(x){var e=document.getElementById('lic-'+x+'-n');P[x]=e?(parseFloat(e.value)||0):LIC_V[x];LIC_V[x]=P[x];});
  if(k==='start')LIC_TOUCH=1;
  if(k==='inv'&&!LIC_TOUCH){LIC_V.start=P.start=P.inv;var se=document.getElementById('lic-start-n'),ss=document.getElementById('lic-start');if(se){se.value=P.inv;ss.value=P.inv;}}
  P.wr=8;P.pick=LIC_V.pick;P.wm=LIC_V.wm;P.inv=Math.max(1,P.inv);P.wdy=Math.max(1,P.wdy);P.start=Math.max(1,P.start);P.every=Math.max(0,Math.round(P.every));
  var s=LIC_SC[LIC_I],B=licRun(0.08,true,P,s);
  if(s.wd==='F'){document.getElementById('lic-out').innerHTML=fwHtml([{R:B,taxed:true,c:'#FAC400',bg:'#fff9e0',tc:'#11336F',pl:8,title:P.ar+'% CAGR · Taxable · No life cover',note:'<div style="margin-top:.6rem;font-size:12.5px;color:#11336F;background:#fdf1bd;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">Tax at '+P.tax+'% on gains above '+fmt(P.ex)+' in the year you withdraw everything.</div>'}],P,0,'licPlan');return;}
  var yrs=function(r){return r.gone?'<div style="font-size:11.5px;color:#b45309;margin-top:4px;">⚠ Fund runs out in year '+r.gone+'</div>':'';};
  var card=function(l,v,cl){return '<div class="res-card"><div class="res-label">'+l+'</div><div class="res-value'+(cl?' '+cl:'')+'" style="font-size:1.05rem;">'+v+'</div></div>';};
  var th='padding:8px 10px;';
  var h='<div style="border:2px solid #FAC400;border-radius:14px;padding:.9rem;background:#fff9e0;"><div style="font-weight:800;color:#11336F;margin-bottom:.5rem;">'+P.ar+'% CAGR while investing · Taxable · No life cover<br><span style="font-weight:600;font-size:12px;opacity:.85">Fixed 8% CAGR while withdrawing</span></div><div class="results results-2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">'
   +card('Total invested',fmt(B.inv))+card('Corpus when withdrawals start',fmt(B.corpus))+card('Each '+((s.pick?P.pick:s.wd)==='M'?'month':'withdrawal')+' you take',fmt(B.wAmt))+card('Total withdrawn (gross)',fmt(B.wd))+card('Tax on withdrawals',fmt(B.tax),'red')+card('Net withdrawn',fmt(B.wd-B.tax),'green')+card('Fund value at end',fmt(B.fund),'green')+card('Value after tax if redeemed',fmt(B.fund-B.finalTax),'green')+'</div>'
   +'<div style="margin-top:.6rem;font-size:12.5px;color:#11336F;background:#fdf1bd;border-radius:10px;padding:.55rem .7rem;line-height:1.5;">Tax at '+P.tax+'% on gains above '+fmt(P.ex)+' a year. Closing-value tax if fully redeemed: <b>'+fmt(B.finalTax)+'</b>. No life cover is included in this illustration.</div>'+yrs(B)+'</div>';
  h+='<div style="font-weight:700;font-size:14px;margin:1.2rem 0 .6rem;">📋 Year-by-year</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;min-width:560px;"><thead><tr style="background:#f3f4f6;text-align:right;"><th style="'+th+'text-align:left;">Year</th><th style="'+th+'">Invested this year</th><th style="'+th+'">Total invested</th><th style="'+th+'">Withdrawn</th><th style="'+th+'">Tax</th><th style="'+th+'">Fund value</th></tr></thead><tbody>'
   +B.rows.map(function(x,i){return '<tr style="border-bottom:1px solid #f3f4f6;text-align:right;'+(i%2?'background:#fafafa;':'')+'"><td style="'+th+'text-align:left;font-weight:500;">Yr '+x.y+'</td><td style="'+th+'">'+(x.yi>0?fmt(x.yi):'—')+'</td><td style="'+th+'">'+fmt(x.inv)+'</td><td style="'+th+'color:#b45309;">'+(x.w>0?fmt(x.w):'—')+'</td><td style="'+th+'color:#b91c1c;">'+(x.tax>0?fmt(x.tax):'—')+'</td><td style="'+th+'font-weight:600;color:#11336F;">'+fmt(x.fund)+'</td></tr>';}).join('')+'</tbody></table></div>';
  document.getElementById('lic-out').innerHTML=h;
}
licRender();licCalc();
