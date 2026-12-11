
/* ── Fund Analysis: professional chart overview (growth, returns, risk-return, drawdown) ── */
(function(){
var PAL=['#2dce89','#4f9cf9','#f5c542','#ff8a5c','#b583ff','#ef5da8','#22d3ee','#a3e635','#f87171'];
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var store={},uid=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function short(n){return String(n).replace(/\s*-\s*(Gr|Growth|Direct).*$/i,'').replace(/\s+Direct Plan.*$/i,'').replace(/\s+Fund$/i,'').replace(/\s+Growth$/i,'')}
function inr(v){if(v>=1e7)return '₹'+(v/1e7).toFixed(2)+' Cr';if(v>=1e5)return '₹'+(v/1e5).toFixed(2)+' L';return '₹'+Math.round(v).toLocaleString('en-IN')}
function pct(v,d){return v==null||isNaN(v)?'–':(v*100).toFixed(d==null?1:d)+'%'}
function ym(s){return MON[+s.slice(5,7)-1]+' '+s.slice(2,4).replace(/^/,'’')}
function niceMax(v){var m=Math.pow(10,Math.floor(Math.log10(v))),f=v/m;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*m}
function itemsCat(L){return L.map(function(f,i){var r={};f.per.forEach(function(p){r[parseInt(p[0])]=p[3]});return {name:short(f.name),full:f.name,monthly:f.monthly,ret:r,mdd:f.mdd,partial:!!f.partial}})}
function itemsAn(F){return F.map(function(f){return {name:short(f.name),full:f.name,monthly:f.nav,ret:{1:f.perf[0][1],3:f.perf[1][1],5:f.perf[2][1],10:f.perf[3][1]},mdd:f.risk[0][1],partial:false}})}
function legend(items,id){return '<div class="rav-leg">'+items.map(function(it,i){return '<button type="button" class="rav-lg" data-i="'+i+'" onclick="ravToggle(\''+id+'\','+i+',this)" style="--c:'+PAL[i%PAL.length]+'"><i></i>'+esc(it.name)+'</button>'}).join('')+'</div>'}
/* common-window series rebased to ₹1,00,000 */
function series(items){
  var ok=items.map(function(it,i){return {it:it,i:i}}).filter(function(o){return !o.it.partial});
  var start=ok.reduce(function(m,o){return o.it.monthly[0][0]>m?o.it.monthly[0][0]:m},'0000');
  var keys=null;
  ok.forEach(function(o){var ks=o.it.monthly.map(function(q){return q[0]}).filter(function(k){return k>=start});keys=keys?keys.filter(function(k){return ks.indexOf(k)>-1}):ks});
  var out=ok.map(function(o){var m={};o.it.monthly.forEach(function(q){m[q[0]]=q[1]});var b=m[keys[0]];var g=keys.map(function(k){return 100000*m[k]/b});var pk=-1/0,dd=g.map(function(v){pk=Math.max(pk,v);return v/pk-1});var u=0,sp=keys.map(function(k){u+=10000/m[k];return u*m[k]});return {i:o.i,name:o.it.name,g:g,dd:dd,sp:sp}});
  return {keys:keys,s:out};
}
function xTicks(keys,x,W0,W1,H,y0){var t='',last=-99;keys.forEach(function(k,j){if(k.slice(5,7)==='01'||j===0){var yr=+k.slice(0,4);if(yr%2===0||j===0){var px=x(j);if(px-last>46){last=px;t+='<text x="'+px.toFixed(1)+'" y="'+(y0+18)+'" text-anchor="middle" class="rav-ax">'+(j===0?ym(k):k.slice(0,4))+'</text>'}}}});return t}
function gsvg(id,mode){
  var st=store[id],keys=st.keys,S=st.s,n=st.n,W=900,H=330,L=66,R=122,T=14,B=30,w=W-L-R,h=H-T-B,sip=mode==='sip';
  var val=function(s,j){return sip?s.sp[j]:s.g[j]};
  var mx=0;S.forEach(function(s){for(var j=0;j<n;j++){var q=val(s,j);if(q>mx)mx=q}});if(sip)mx=Math.max(mx,10000*n);var top=niceMax(mx*1.03);
  var x=function(j){return L+j*w/(n-1)},y=function(q){return T+h-(q/top)*h};st.y=y;st.H=H;st.mode=mode;
  var g='',ticks=5;for(var k=0;k<=ticks;k++){var q=top*k/ticks,yy=y(q);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="rav-grid"/><text x="'+(L-10)+'" y="'+(yy+4)+'" text-anchor="end" class="rav-ax">'+(q===0?'₹0':inr(q).replace(' ',''))+'</text>'}
  g+=xTicks(keys,x,L,W-R,H,T+h);
  if(sip){var d='';for(var j=0;j<n;j++)d+=(j?'L':'M')+x(j).toFixed(1)+' '+y(10000*(j+1)).toFixed(1);g+='<path d="'+d+'" fill="none" class="rav-inv"/><text x="'+(W-R+8)+'" y="'+(y(10000*n)+4)+'" class="rav-invt">Invested '+inr(10000*n).replace(' ','')+'</text>'}
  else g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(100000)+'" y2="'+y(100000)+'" class="rav-base"/>';
  var ends=S.map(function(s){return {s:s,yy:y(val(s,n-1))}}).sort(function(a,b){return a.yy-b.yy});
  for(var q2=1;q2<ends.length;q2++)if(ends[q2].yy-ends[q2-1].yy<13)ends[q2].yy=ends[q2-1].yy+13;
  var lines=S.map(function(s){var d=s.g.map(function(_,j){return (j?'L':'M')+x(j).toFixed(1)+' '+y(val(s,j)).toFixed(1)}).join('');var col=PAL[s.i%PAL.length];
    return '<g class="rav-ser" data-i="'+s.i+'"'+(st.hid[s.i]?' style="display:none"':'')+'><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+x(n-1)+'" cy="'+y(val(s,n-1))+'" r="3.6" fill="'+col+'"/></g>'}).join('');
  var labs=ends.map(function(o){var col=PAL[o.s.i%PAL.length];return '<g class="rav-ser" data-i="'+o.s.i+'"'+(st.hid[o.s.i]?' style="display:none"':'')+'><text x="'+(W-R+8)+'" y="'+(o.yy+(sip?-8:4))+'" class="rav-end" fill="'+col+'">'+inr(val(o.s,n-1)).replace(' ','')+'</text></g>'}).join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" class="rav-svg" role="img" aria-label="Growth of each fund">'+g+lines+labs+'<line class="rav-cur" x1="0" x2="0" y1="'+T+'" y2="'+(T+h)+'" style="display:none"/></svg><div class="rav-tip" style="display:none"></div>';
}
function takeText(st,mode){
  var n=st.n,sip=mode==='sip',v=function(s){return sip?s.sp[n-1]:s.g[n-1]};
  var a=st.s.slice().sort(function(p,q){return v(q)-v(p)}),hi=a[0],lo=a[a.length-1];
  var yrs=((n-1)/12).toFixed(0);
  if(sip)return 'A ₹10,000 monthly SIP for '+yrs+' years put in '+inr(10000*n)+' and ended at <b>'+inr(v(hi))+'</b> in '+esc(hi.name)+(a.length>1?' versus <b>'+inr(v(lo))+'</b> in '+esc(lo.name)+'.':'.');
  return '₹1,00,000 invested '+yrs+' years ago became <b>'+inr(v(hi))+'</b> in '+esc(hi.name)+(a.length>1?' and <b>'+inr(v(lo))+'</b> in '+esc(lo.name)+', a gap of <b>'+inr(v(hi)-v(lo))+'</b>.':'.');
}
function growth(items){
  var S=series(items),keys=S.keys;if(!keys||keys.length<12)return '';
  var id='rav'+(++uid);store[id]={type:'g',keys:keys,s:S.s,x0:66,w:900-66-122,n:keys.length,hid:{},mode:'lump'};
  var cmpNote=items.some(function(i){return i.partial})?' Funds without data from the common start are left out.':'';
  return '<div class="rav-card rav-wide"><div class="rav-head"><div><div class="rav-h">Growth of your investment</div><div class="rav-s">Month-end NAV, '+ym(keys[0])+' to '+ym(keys[keys.length-1])+' (the window every fund shares).'+cmpNote+'</div></div>'
   +'<div class="rav-seg"><button type="button" class="on" onclick="ravMode(\''+id+'\',\'lump\',this)">Lump sum ₹1,00,000</button><button type="button" onclick="ravMode(\''+id+'\',\'sip\',this)">Monthly SIP ₹10,000</button></div></div>'
   +'<div class="rav-take" id="'+id+'t">'+takeText(store[id],'lump')+'</div>'
   +legend(items,id)+'<div class="rav-wrap" id="'+id+'" data-chart="1">'+gsvg(id,'lump')+'</div><div class="rav-hint">Hover to compare funds · click a name above to hide or show it</div></div>';
}
function kpis(items){
  var r=items.map(function(it){return {n:it.name,r5:it.ret[5]!=null?it.ret[5]:it.ret[3],f:it.mdd==null?null:-it.mdd}});
  var wr=r.filter(function(x){return x.r5!=null}),wf=r.filter(function(x){return x.f!=null});
  if(!wr.length||!wf.length)return '';
  var best=wr.slice().sort(function(a,b){return b.r5-a.r5})[0],safe=wf.slice().sort(function(a,b){return a.f-b.f})[0];
  var both=r.filter(function(x){return x.r5!=null&&x.f>0}).map(function(x){return {n:x.n,s:x.r5/x.f}}).sort(function(a,b){return b.s-a.s})[0];
  var avg=wr.reduce(function(a,x){return a+x.r5},0)/wr.length;
  var t=function(l,val,sub,cls){return '<div class="rav-kpi"><div class="rav-kl">'+l+'</div><div class="rav-kv '+(cls||'')+'">'+val+'</div><div class="rav-ks">'+sub+'</div></div>'};
  return '<div class="rav-kpis">'+t('Highest 5Y return',pct(best.r5),esc(best.n),'pos')+t('Smallest fall',pct(-safe.f,1),esc(safe.n),'')+(both?t('Best return for the risk',both.s.toFixed(2)+'×',esc(both.n)+' · CAGR ÷ max fall',''):'')+t('Group average 5Y',pct(avg),wr.length+' funds compared','')+'</div>';
}
function drawdown(items){
  var S=series(items),keys=S.keys;if(!keys||keys.length<12)return '';
  var id='rav'+(++uid),W=900,H=250,L=62,R=24,T=10,B=44,w=W-L-R,h=H-T-B,n=keys.length;
  var mn=0;S.s.forEach(function(s){s.dd.forEach(function(v){if(v<mn)mn=v})});var low=-Math.ceil(-mn*20)/20-0.02;
  var x=function(j){return L+j*w/(n-1)},y=function(v){return T+(v/low)*h};
  var g='',st=low<-0.5?0.2:0.1;for(var v=0;v>=low-1e-9;v-=st){var yy=y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="rav-grid"/><text x="'+(L-10)+'" y="'+(yy+4)+'" text-anchor="end" class="rav-ax">'+(v===0?'0%':(v*100).toFixed(0)+'%')+'</text>'}
  g+=xTicks(keys,x,L,W-R,H,T+h);
  var c0=keys.indexOf('2020-02'),c1=keys.indexOf('2020-03');if(c0>-1&&c1>-1){var bx=x(c0)-4,bw=x(c1)-x(c0)+8;g+='<rect x="'+bx+'" y="'+T+'" width="'+bw+'" height="'+h+'" class="rav-band"/><text x="'+(bx+bw/2)+'" y="'+(T+h+30)+'" text-anchor="middle" class="rav-bandt">COVID-19 crash</text>'}
  var lines=S.s.map(function(s){var d=s.dd.map(function(v,j){return (j?'L':'M')+x(j).toFixed(1)+' '+y(v).toFixed(1)}).join('');return '<g class="rav-ser" data-i="'+s.i+'"><path d="'+d+'" fill="none" stroke="'+PAL[s.i%PAL.length]+'" stroke-width="1.8" stroke-linejoin="round"/></g>'}).join('');
  store[id]={type:'d',keys:keys,s:S.s,x0:L,w:w,n:n,hid:{},y:y,H:H,mode:'dd'};
  return '<div class="rav-card rav-wide"><div class="rav-h">How far each fund fell from its peak</div><div class="rav-s">Drawdown on month-end NAV: 0% means the fund was at a new high. Deeper dips and longer time below zero mean a bumpier ride. Hover for exact values.</div>'
   +'<div class="rav-wrap" id="'+id+'" data-chart="1"><svg viewBox="0 0 '+W+' '+H+'" class="rav-svg" role="img" aria-label="Drawdown from peak for each fund">'+g+lines+'<line class="rav-cur" x1="0" x2="0" y1="'+T+'" y2="'+(T+h)+'" style="display:none"/></svg><div class="rav-tip" style="display:none"></div></div></div>';
}
function bars(items,period){
  var id='rav'+(++uid);store[id]={type:'b',items:items};
  return '<div class="rav-card"><div class="rav-h">Annualised returns</div><div class="rav-s">Trailing CAGR to 31 Dec 2025.</div><div class="rav-seg" data-for="'+id+'">'+[1,3,5,10].map(function(p){return '<button type="button" class="'+(p===(period||5)?'on':'')+'" onclick="ravPeriod(\''+id+'\','+p+',this)">'+p+'Y</button>'}).join('')+'</div><div id="'+id+'" class="rav-bars">'+barsInner(items,period||5)+'</div></div>';
}
function barsInner(items,p){
  var rows=items.map(function(it,i){return {n:it.name,v:it.ret[p],i:i}}).filter(function(r){return typeof r.v==='number'}).sort(function(a,b){return b.v-a.v});
  if(!rows.length)return '<div class="rav-s">No '+p+'-year history for these funds.</div>';
  var mx=Math.max.apply(null,rows.map(function(r){return Math.abs(r.v)}))||1;
  return rows.map(function(r,k){return '<div class="rav-brow"><div class="rav-bn" title="'+esc(r.n)+'">'+esc(r.n)+'</div><div class="rav-bt"><div class="rav-bf" style="width:'+Math.max(2,Math.abs(r.v)/mx*100).toFixed(1)+'%;background:'+PAL[r.i%PAL.length]+(r.v<0?';opacity:.55':'')+'"></div></div><div class="rav-bv'+(r.v<0?' neg':'')+'">'+pct(r.v)+'</div></div>'}).join('');
}
function scatter(items){
  var pts=items.map(function(it,i){return {i:i,n:it.name,x:it.mdd==null?null:-it.mdd,y:it.ret[5]!=null?it.ret[5]:it.ret[3]}}).filter(function(p){return p.x!=null&&p.y!=null});
  if(pts.length<2)return '';
  var W=420,H=330,L=48,R=16,T=14,B=40,w=W-L-R,h=H-T-B;
  var xl=Math.floor(Math.min.apply(null,pts.map(function(p){return p.x}))*20-1)/20,xh=Math.ceil(Math.max.apply(null,pts.map(function(p){return p.x}))*20+1)/20;
  var yl=Math.floor(Math.min.apply(null,pts.map(function(p){return p.y}))*20-1)/20,yh=Math.ceil(Math.max.apply(null,pts.map(function(p){return p.y}))*20+1)/20;
  xl=Math.max(0,xl);if(xh-xl<.1)xh=xl+.1;if(yh-yl<.1)yh=yl+.1;
  var x=function(v){return L+(v-xl)/(xh-xl)*w},y=function(v){return T+h-(v-yl)/(yh-yl)*h};
  var g='';for(var v=Math.ceil(xl*20)/20;v<=xh+1e-9;v+=.05){g+='<line x1="'+x(v)+'" x2="'+x(v)+'" y1="'+T+'" y2="'+(T+h)+'" class="rav-grid"/><text x="'+x(v)+'" y="'+(T+h+16)+'" text-anchor="middle" class="rav-ax">'+(v*100).toFixed(0)+'%</text>'}
  for(var u=Math.ceil(yl*20)/20;u<=yh+1e-9;u+=.05){g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(u)+'" y2="'+y(u)+'" class="rav-grid"/><text x="'+(L-8)+'" y="'+(y(u)+4)+'" text-anchor="end" class="rav-ax">'+(u*100).toFixed(0)+'%</text>'}
  var mxv=pts.reduce(function(a,p){return a+p.x},0)/pts.length,myv=pts.reduce(function(a,p){return a+p.y},0)/pts.length;
  g+='<line x1="'+x(mxv)+'" x2="'+x(mxv)+'" y1="'+T+'" y2="'+(T+h)+'" class="rav-base"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(myv)+'" y2="'+y(myv)+'" class="rav-base"/>';
  g+='<text x="'+(L+8)+'" y="'+(T+14)+'" class="rav-quad">Higher return, smaller fall</text>';
  var dots=pts.map(function(p,k){var col=PAL[p.i%PAL.length];return '<g><circle cx="'+x(p.x).toFixed(1)+'" cy="'+y(p.y).toFixed(1)+'" r="11" fill="'+col+'" fill-opacity=".92" stroke="#0d1412" stroke-width="2"><title>'+esc(p.n)+': 5Y CAGR '+pct(p.y)+', max fall '+pct(-p.x)+'</title></circle><text x="'+x(p.x).toFixed(1)+'" y="'+(y(p.y)+4).toFixed(1)+'" text-anchor="middle" class="rav-dot">'+(p.i+1)+'</text></g>'}).join('');
  var key='<div class="rav-key">'+pts.map(function(p){return '<span><b style="background:'+PAL[p.i%PAL.length]+'">'+(p.i+1)+'</b>'+esc(p.n)+'</span>'}).join('')+'</div>';
  return '<div class="rav-card"><div class="rav-h">Return vs. risk</div><div class="rav-s">5-year CAGR against the deepest fall. Top-left is the sweet spot.</div><svg viewBox="0 0 '+W+' '+H+'" class="rav-svg" role="img" aria-label="Return versus maximum drawdown">'+g+dots+'<text x="'+(L+w/2)+'" y="'+(H-4)+'" text-anchor="middle" class="rav-axt">Maximum fall from peak →</text><text transform="translate(12 '+(T+h/2)+') rotate(-90)" text-anchor="middle" class="rav-axt">5-year CAGR →</text></svg>'+key+'</div>';
}
function overview(items,title){
  if(!items||!items.length)return '';
  return '<div class="rav"><div class="rav-top"><div class="rav-eyebrow">Visual overview</div><div class="rav-title">'+esc(title)+'</div></div>'
    +kpis(items)+growth(items)+'<div class="rav-grid2">'+bars(items,5)+scatter(items)+'</div>'+drawdown(items)
    +'<div class="rav-s" style="margin:-6px 4px 18px">Past performance does not indicate future returns. Charts use growth-option NAV, before tax and exit load.</div></div>';
}
window.ravToggle=function(id,i,btn){var st=store[id];if(!st)return;st.hid[i]=!st.hid[i];btn.classList.toggle('off',!!st.hid[i]);var wrap=document.getElementById(id);if(wrap)[].forEach.call(wrap.querySelectorAll('.rav-ser[data-i="'+i+'"]'),function(g){g.style.display=st.hid[i]?'none':''})};
window.ravMode=function(id,mode,btn){var st=store[id];if(!st)return;document.getElementById(id).innerHTML=gsvg(id,mode);var t=document.getElementById(id+'t');if(t)t.innerHTML=takeText(st,mode);[].forEach.call(btn.parentNode.children,function(b){b.classList.toggle('on',b===btn)})};
window.ravPeriod=function(id,p,btn){var st=store[id];if(!st)return;document.getElementById(id).innerHTML=barsInner(st.items,p);[].forEach.call(btn.parentNode.children,function(b){b.classList.toggle('on',b===btn)})};
/* hover tooltip */
function move(e){
  var wrap=e.target.closest&&e.target.closest('.rav-wrap[data-chart]');if(!wrap)return;
  var st=store[wrap.id];if(!st)return;var svg=wrap.querySelector('svg'),r=svg.getBoundingClientRect(),W=svg.viewBox.baseVal.width;
  var px=(e.clientX-r.left)/r.width*W,j=Math.round((px-st.x0)/st.w*(st.n-1));
  var tip=wrap.querySelector('.rav-tip'),cur=wrap.querySelector('.rav-cur');
  if(j<0||j>=st.n){tip.style.display='none';cur.style.display='none';return}
  var cx=st.x0+j*st.w/(st.n-1);cur.setAttribute('x1',cx);cur.setAttribute('x2',cx);cur.style.display='';
  var sipm=st.type==='g'&&st.mode==='sip';var rows=st.s.filter(function(s){return !st.hid[s.i]}).map(function(s){return {n:s.name,i:s.i,v:st.type==='g'?(sipm?s.sp[j]:s.g[j]):s.dd[j]}}).sort(function(a,b){return b.v-a.v});
  var py=(e.clientY-r.top)/r.height*st.H,bi=-1,bd=1e9;rows.forEach(function(o){var d=Math.abs(st.y(st.type==='g'?o.v:o.v)-py);if(d<bd){bd=d;bi=o.i}});
  [].forEach.call(wrap.querySelectorAll('.rav-ser'),function(g){g.style.opacity=(bd<40&&+g.getAttribute('data-i')!==bi)?.2:1});
  tip.innerHTML='<div class="rav-tm">'+ym(st.keys[j])+' '+st.keys[j].slice(0,4)+'</div>'+(sipm?'<div class="rav-tr rav-tinv"><i style="background:#8fa098"></i><span>Total invested</span><b>'+inr(10000*(j+1))+'</b></div>':'')+rows.map(function(o){return '<div class="rav-tr'+(o.i===bi&&bd<40?' hl':'')+'"><i style="background:'+PAL[o.i%PAL.length]+'"></i><span>'+esc(o.n)+'</span><b>'+(st.type==='g'?inr(o.v):pct(o.v))+'</b></div>'}).join('');
  tip.style.display='block';var left=(cx/W)*r.width+14;if(left>r.width-tip.offsetWidth-6)left=(cx/W)*r.width-tip.offsetWidth-14;tip.style.left=Math.max(4,left)+'px';tip.style.top='8px';
}
document.addEventListener('mousemove',move);document.addEventListener('touchmove',function(e){if(e.touches[0])move({target:e.target,clientX:e.touches[0].clientX})},{passive:true});
document.addEventListener('mouseleave',function(){},true);
document.addEventListener('mouseout',function(e){var w=e.target.closest&&e.target.closest('.rav-wrap[data-chart]');if(w&&!w.contains(e.relatedTarget)){var t=w.querySelector('.rav-tip'),c=w.querySelector('.rav-cur');if(t)t.style.display='none';if(c)c.style.display='none';[].forEach.call(w.querySelectorAll('.rav-ser'),function(g){g.style.opacity=1})}});
/* hook into the existing views */
var _cat=window.resAnCatHtml;
window.resAnCatHtml=function(g){var h=_cat(g);try{var L=RES_CAT.filter(function(f){return f.group===g});return overview(itemsCat(L),RES_CAT_VIEWS[g])+h}catch(e){console.error(e);return h}};
function regroup(){
  var bar=document.querySelector('#res-analysis-body .res-an-views');if(!bar||bar.getAttribute('data-g'))return;
  var G=[['Overview',['0']],['By category',['lm','hy','lc','fc','mc','sc','ma','gd']],['Tools',['ge','al','cmp','hr']]],frag=document.createDocumentFragment();
  G.forEach(function(g){var box=document.createElement('div');box.className='rav-ng';var lab=document.createElement('div');lab.className='rav-ngl';lab.textContent=g[0];var row=document.createElement('div');row.className='rav-np';
    g[1].forEach(function(k){var b=document.getElementById('res-an-vb-'+k);if(!b)return;var m=/\s*\((\d+)(?: funds)?\)\s*$/.exec(b.textContent);if(m){b.innerHTML=esc(b.textContent.replace(m[0],''))+'<em>'+m[1]+'</em>'}row.appendChild(b)});
    box.appendChild(lab);box.appendChild(row);frag.appendChild(box)});
  bar.appendChild(frag);bar.setAttribute('data-g','1');
}
var _ren=window.resRenderAnalysis;
window.resRenderAnalysis=function(){var el=document.getElementById('res-analysis-body');var first=el&&!el.getAttribute('data-ready');_ren.apply(this,arguments);if(first){try{regroup();var v0=document.getElementById('res-an-v-0');if(v0)v0.insertAdjacentHTML('afterbegin',overview(itemsAn(RES_ANALYSIS.funds),'SIP Allocation Report — 5 funds'))}catch(e){console.error(e)}}};
})();
