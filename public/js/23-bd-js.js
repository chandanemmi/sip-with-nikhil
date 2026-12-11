
/* ── Corporate Bond Calculator: monthly coupon, bullet maturity ── */
var BD_V={face:1000000,price:100,cpn:10,mon:36,red:100,reinv:0,tax:30,ytm:11};
function bdF(k,label,min,max,step,pre,suf,wide){var v=BD_V[k];return '<div class="slider-row"><div class="slider-label"><span>'+label+'</span><span class="slider-val">'+(pre?'<span class="slider-val-prefix">'+pre+'</span>':'')+'<input class="slider-num-input'+(wide?' wide':'')+'" type="number" id="bd-'+k+'-n" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'" oninput="syncSliderFromInput(\'bd-'+k+'\',\'bd-'+k+'-n\','+min+','+max+');bdCalc();">'+(suf?'<span class="slider-val-suffix">'+suf+'</span>':'')+'</span></div><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" oninput="syncInputFromSlider(\'bd-'+k+'\',\'bd-'+k+'-n\');bdCalc();" id="bd-'+k+'"></div>';}
function bdRender(){
  document.getElementById('bd-fields').innerHTML=
   bdF('face','Face value you hold',10000,50000000,10000,'₹','',1)
  +bdF('price','Price you pay (% of face value)',80,120,0.5,'','%')
  +bdF('cpn','Coupon rate (yearly, paid monthly)',1,24,0.05,'','%')
  +bdF('mon','Tenure',6,180,1,'','months')
  +bdF('red','Maturity rate (redemption value, % of face)',80,130,0.5,'','%')
  +bdF('reinv','If monthly interest is reinvested, at',0,15,0.5,'','% a year')
  +bdF('tax','Your tax slab on interest',0,43,1,'','%')
  +bdF('ytm','Target yield to maturity (to find the price to pay)',4,20,0.25,'','%');
}
function bdIrr(out,cpn,red,n){var lo=-0.02,hi=0.1;for(var i=0;i<80;i++){var m=(lo+hi)/2,v=-out+red/Math.pow(1+m,n);for(var k=1;k<=n;k++)v+=cpn/Math.pow(1+m,k);if(v>0)lo=m;else hi=m;}return (lo+hi)/2;}
function bdCalc(){
  var P={};['face','price','cpn','mon','red','reinv','tax','ytm'].forEach(function(x){var e=document.getElementById('bd-'+x+'-n');P[x]=e?(parseFloat(e.value)||0):BD_V[x];BD_V[x]=P[x];});
  var n=Math.max(1,Math.round(P.mon)),face=P.face,out=face*P.price/100,mi=face*P.cpn/1200,red=face*P.red/100,t=P.tax/100;
  var totInt=mi*n,net=mi*(1-t),taxT=totInt*t,back=totInt+red,gain=back-out;
  var gainTaxNote=red>out?(red-out):0;
  var r=bdIrr(out,mi,red,n),rt=bdIrr(out,net,red,n),eff=Math.pow(1+r,12)-1,efft=Math.pow(1+rt,12)-1;
  var ty=Math.pow(1+P.ytm/100,1/12)-1,pv=red/Math.pow(1+ty,n);for(var q=1;q<=n;q++)pv+=mi/Math.pow(1+ty,q);var tprice=pv/face*100,curY=P.price>0?P.cpn/(P.price/100):0;
  var rr=Math.pow(1+P.reinv/100,1/12)-1,fv=0;for(var k=1;k<=n;k++)fv+=mi*Math.pow(1+rr,n-k);
  var card=function(l,v,c){return '<div class="res-card"><div class="res-label">'+l+'</div><div class="res-value'+(c?' '+c:'')+'" style="font-size:1.05rem;">'+v+'</div></div>';};
  var h='<div class="results results-2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">'
   +card('Amount you invest',fmt(out))+card('Interest every month',fmt(mi),'green')+card('Interest every month, after tax',fmt(net),'green')+card('Interest every year',fmt(mi*12))
   +card('Total interest ('+n+' months)',fmt(totInt),'green')+card('Paid back at maturity',fmt(red))+card('Total money back',fmt(back))+card('Total gain',fmt(gain),gain>=0?'green':'red')
   +card('Yield to maturity (YTM)',(eff*100).toFixed(2)+'% a year','green')+card('YTM, simple (monthly rate × 12)',(r*1200).toFixed(2)+'%')+card('YTM after tax',(efft*100).toFixed(2)+'% a year')+card('Current yield (coupon ÷ price)',curY.toFixed(2)+'%')+card('Price to pay for '+P.ytm+'% YTM',tprice.toFixed(2)+'% of face ('+fmt(face*tprice/100)+')','green')+card('Tax on interest',fmt(taxT),'red')+(P.reinv>0?card('Interest reinvested grows to',fmt(fv+red)):'')+'</div>';
  h+='<div style="margin-top:.7rem;font-size:12.5px;color:#0e3b30;background:#e8f2ed;border-radius:10px;padding:.6rem .8rem;line-height:1.55;">💡 Pay <b>'+P.price+'%</b> of face value, get <b>'+fmt(mi)+'</b> every month for <b>'+n+'</b> months ('+P.cpn+'% coupon), then <b>'+P.red+'%</b> of face value at maturity. Your yield to maturity (YTM) is <b>'+(eff*100).toFixed(2)+'%</b> a year'+(P.price<100?' (higher than the coupon because you buy below face value)':(P.price>100?' (lower than the coupon because you pay above face value)':''))+'.'+(P.reinv>0?' If every monthly payout is reinvested at '+P.reinv+'%, the pot at maturity is <b>'+fmt(fv+red)+'</b>.':'')+'</div>';
  var th='padding:8px 10px;',yrs=Math.ceil(n/12),rows='',cum=0;
  for(var y=1;y<=yrs;y++){var mths=Math.min(12,n-(y-1)*12),iy=mi*mths;cum+=iy;
    rows+='<tr style="border-bottom:1px solid #f3f4f6;text-align:right;'+(y%2?'':'background:#fafafa;')+'"><td style="'+th+'text-align:left;font-weight:500;">Year '+y+'</td><td style="'+th+'">'+mths+'</td><td style="'+th+'">'+fmt(mi)+'</td><td style="'+th+'color:#157a5a;">'+fmt(iy)+'</td><td style="'+th+'">'+fmt(iy*(1-t))+'</td><td style="'+th+'">'+fmt(cum)+'</td><td style="'+th+'font-weight:600;">'+(y===yrs?fmt(red):'—')+'</td></tr>';}
  h+='<div style="font-weight:700;font-size:14px;margin:1.2rem 0 .6rem;">📋 Year-by-year</div><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;min-width:620px;"><thead><tr style="background:#f3f4f6;text-align:right;"><th style="'+th+'text-align:left;">Year</th><th style="'+th+'">Months paid</th><th style="'+th+'">Monthly interest</th><th style="'+th+'">Interest this year</th><th style="'+th+'">After tax</th><th style="'+th+'">Total interest so far</th><th style="'+th+'">Principal back</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  var mr='';for(var m=1;m<=n;m++){mr+='<tr style="border-bottom:1px solid #f3f4f6;text-align:right;"><td style="'+th+'text-align:left;">Month '+m+'</td><td style="'+th+'">'+fmt(mi)+'</td><td style="'+th+'">'+fmt(mi*m)+'</td><td style="'+th+'">'+(m===n?fmt(red):'—')+'</td></tr>';}
  h+='<details style="margin-top:1rem;"><summary style="cursor:pointer;font-weight:600;font-size:13px;color:#0e3b30;">📅 See every monthly payment</summary><div style="overflow-x:auto;max-height:340px;overflow-y:auto;margin-top:.6rem;"><table style="width:100%;border-collapse:collapse;font-size:.85rem;min-width:420px;"><thead><tr style="background:#f3f4f6;text-align:right;"><th style="'+th+'text-align:left;">Month</th><th style="'+th+'">Interest paid</th><th style="'+th+'">Total interest</th><th style="'+th+'">Principal back</th></tr></thead><tbody>'+mr+'</tbody></table></div></details>';
  document.getElementById('bd-out').innerHTML=h;
}
bdRender();bdCalc();
