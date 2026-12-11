
(function(){
var $=function(i){return document.getElementById(i)},n=function(v){return Math.round(v).toLocaleString('en-IN')};
function short(v){return v>=1e7?'₹'+(v/1e7).toFixed(2)+' crore':v>=1e5?'₹'+(v/1e5).toFixed(2)+' lakh':'₹'+n(v)}
function calc(){var p=+$('rd-p').value,y=+$('rd-y').value,u=$('rd-u').value/100,r=$('rd-r').value/1200,v=0,i=0,a=[];
for(var k=0;k<y;k++){var m=p*Math.pow(1+u,k);for(var j=0;j<12;j++){v=(v+m)*(1+r);i+=m}a.push([i,v])}
$('rd-o1').value='₹'+n(p);$('rd-o2').value=y;$('rd-o3').value=$('rd-u').value+'%';$('rd-o4').value=$('rd-r').value+'% a year';
$('rd-tot').textContent=short(v);$('rd-inv').textContent=short(i);$('rd-gr').textContent=short(v-i);$('rd-last').textContent='Year '+y;
var B=$('rd-bars');while(B.children.length<y)B.insertAdjacentHTML('beforeend','<div class="rd-bar"><b></b><s></s></div>');while(B.children.length>y)B.lastChild.remove();
a.forEach(function(q,k){var c=B.children[k];c.children[0].style.height=(q[1]-q[0])/v*100+'%';c.children[1].style.height=q[0]/v*100+'%';c.setAttribute('data-k',k);c.removeAttribute('title')});window._rdA=a;
$('rd-send').href='https://wa.me/919731094521?text='+encodeURIComponent('Hi Nikhil, I tried your SIP calculator: ₹'+n(p)+' a month for '+y+' years, '+$('rd-u').value+'% yearly step-up, '+$('rd-r').value+'% assumed return. Illustrative value '+short(v)+'. Can we talk?')}
['rd-p','rd-y','rd-u','rd-r'].forEach(function(i){$(i).oninput=calc});calc();
(function(){var B=$('rd-bars'),tip=$('rd-tip'),box=B.parentNode;
function show(bar){var k=+bar.getAttribute('data-k'),a=window._rdA&&window._rdA[k];if(!a)return;
tip.innerHTML='<div class="rd-tt">Year '+(k+1)+'</div><div class="rd-tr"><i style="background:#6fa793"></i>You invested<b>'+short(a[0])+'</b></div><div class="rd-tr"><i style="background:#f4ac17"></i>Growth<b>'+short(a[1]-a[0])+'</b></div><div class="rd-tr rd-tot"><span>Value</span><b>'+short(a[1])+'</b></div>';
tip.style.display='block';var br=bar.getBoundingClientRect(),xr=box.getBoundingClientRect(),left=br.left-xr.left+br.width/2-tip.offsetWidth/2;
left=Math.max(0,Math.min(left,xr.width-tip.offsetWidth));tip.style.left=left+'px';tip.style.top=Math.max(0,br.top-xr.top-tip.offsetHeight-12)+'px'}
B.addEventListener('mouseover',function(e){var b=e.target.closest('.rd-bar');if(b)show(b)});
B.addEventListener('mouseleave',function(){tip.style.display='none'});
B.addEventListener('touchstart',function(e){var t=e.touches[0],el=document.elementFromPoint(t.clientX,t.clientY),b=el&&el.closest&&el.closest('.rd-bar');if(b)show(b)},{passive:true});
})();
var G=[['A home down payment','Match the risk to how soon you need the money.'],['Your child’s education','Plan for rising fees, and reduce risk as the date gets close.'],['Retirement','A long horizon, with step-ups as your income grows.'],['Saving tax','ELSS has a three-year lock-in. Deductions depend on your tax regime.'],['Protecting your family','Life and health cover, sorted before you chase returns.']];
$('rd-gl').innerHTML=G.map(function(g){return '<div class="rd-goal"><h3>'+g[0]+'</h3><p>'+g[1]+'</p><a target="_blank" rel="noopener" href="https://wa.me/919731094521?text='+encodeURIComponent('Hi Nikhil, I’d like to talk about: '+g[0])+'">Ask about this</a></div>'}).join('');
})();
