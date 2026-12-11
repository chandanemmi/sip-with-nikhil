
(function(){
try{
var RM=window.matchMedia('(prefers-reduced-motion:reduce)').matches,TOUCH=window.matchMedia('(hover:none)').matches;
var SEL='.page .photo-card,.page .rd-goal,.page .rd-steps li,.page .partner-pill,.page .rd-cta,.page .contact-item,.page .res-card,.page .hero-stats>*,#family-tool-overlay .fmto-mini,#research-overlay .rav-kpi';
function glare(el){if(getComputedStyle(el).position==='static')el.style.position='relative';var g=document.createElement('span');g.className='d3-glare';el.appendChild(g);}
function prep(root){
  (root||document).querySelectorAll(SEL).forEach(function(el){
    if(el.dataset.d3)return;el.dataset.d3=1;
    if(RM)return;
    el.classList.add('d3-tilt');if(!TOUCH)glare(el);
    if(!TOUCH){
      var mx=el.matches('.rd-plan,.rd-cta')?3:9;
      el.addEventListener('mousemove',function(e){
        var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
        el.classList.add('d3-live','d3-hot');
        el.style.setProperty('--gx',px*100+'%');el.style.setProperty('--gy',py*100+'%');
        el.style.transform='perspective(900px) rotateX('+((.5-py)*mx).toFixed(2)+'deg) rotateY('+((px-.5)*mx*1.4).toFixed(2)+'deg) translateZ(8px)';
      });
      el.addEventListener('mouseleave',function(){el.classList.remove('d3-live','d3-hot');el.style.transform='';});
    }
  });
}
function reveal(){
  if(RM||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('d3-in');io.unobserve(e.target);setTimeout(function(){e.target.classList.remove('d3-rv','d3-in');},1000);}});},{threshold:.12});
  document.querySelectorAll('.page .rd-goal,.page .rd-steps li,.page .partner-pill,.page .rd-cta,.page .contact-item,.page .section-title').forEach(function(el,i){
    if(el.classList.contains('d3-rv'))return;
    el.classList.add('d3-rv');el.style.setProperty('--dl',((i%4)*.08)+'s');io.observe(el);
  });
}
function coins(){
  var h=document.querySelector('.page .hero');if(!h||RM||document.getElementById('d3-coins'))return;
  if(getComputedStyle(h).position==='static')h.style.position='relative';
  var w=document.createElement('div');w.id='d3-coins';w.setAttribute('aria-hidden','true');
  [[ '50%','62%',50,8,0],['93%','88%',40,11,-3],['91%','2%',46,10,-5],['58%','-3%',30,7,-2],['49%','30%',34,12,-6]].forEach(function(c){
    var d=document.createElement('div');d.className='d3-coin';d.style.cssText='left:'+c[0]+';top:'+c[1]+';--s:'+c[2]+'px;--t:'+c[3]+'s;--d:'+c[4]+'s';
    var h='<i class="f">₹</i><i class="b">₹</i>',k;for(k=-4;k<=4;k+=2)h+='<i class="e" style="transform:translateZ('+k+'px)"></i>';
    d.innerHTML=h;w.appendChild(d);});
  h.appendChild(w);
}
function bg(){
  if(RM||TOUCH||document.getElementById('d3-bg'))return;
  var b=document.createElement('div');b.id='d3-bg';b.setAttribute('aria-hidden','true');
  [[ '-6%','12%',220,'radial-gradient(circle at 30% 30%,#fff3cf,#f4ac17 70%)',.5],['90%','58%',300,'radial-gradient(circle at 30% 30%,#e6f1ec,#7fb09c 75%)',.45],['70%','-8%',160,'radial-gradient(circle at 30% 30%,#d2e5dc,#2f6b58 80%)',.28]].forEach(function(s,i){
    var e=document.createElement('b');e.dataset.z=i+1;e.style.cssText='left:'+s[0]+';top:'+s[1]+';width:'+s[2]+'px;height:'+s[2]+'px;background:'+s[3]+';opacity:'+s[4]+';';b.appendChild(e);});
  document.body.insertBefore(b,document.body.firstChild);
  var tx=0,ty=0,sc=0,raf=0;
  function draw(){raf=0;b.querySelectorAll('b').forEach(function(e){var z=+e.dataset.z;e.style.transform='translate3d('+(tx*z*14)+'px,'+(ty*z*14-sc*z*.12)+'px,'+(z*30)+'px)';});}
  function q(){if(!raf)raf=requestAnimationFrame(draw);}
  window.addEventListener('mousemove',function(e){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;q();},{passive:true});
  window.addEventListener('scroll',function(){sc=window.scrollY;q();},{passive:true});
}
function hero(){
  var pc=document.querySelector('.page .photo-card'),h=document.querySelector('.page .hero');if(!pc||!h||RM||TOUCH)return;
  h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    var c=document.getElementById('d3-coins');if(c){c.style.transform='translate3d('+(px*-22)+'px,'+(py*-16)+'px,0)';}});
}
function slabs(){
  document.querySelectorAll('#calculators .calc-panel table').forEach(function(t){
    var p=t.parentElement;if(!p||p.dataset.slab||p.id==='calculators')return;
    if(!/overflow-x|sw-table|su-table/.test(p.getAttribute('style')||'')&&!p.id)return;
    p.dataset.slab=1;p.classList.add('d3-slab');
    if(RM||TOUCH)return;
    p.style.transformStyle='preserve-3d';p.style.transition='transform .35s cubic-bezier(.2,.8,.2,1)';
    p.addEventListener('mousemove',function(e){var r=p.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;p.style.transition='transform .08s linear';p.style.transform='perspective(1100px) rotateX('+((.5-py)*2.4).toFixed(2)+'deg) rotateY('+((px-.5)*3).toFixed(2)+'deg)';});
    p.addEventListener('mouseleave',function(){p.style.transition='transform .35s cubic-bezier(.2,.8,.2,1)';p.style.transform='';});
  });
}
function init(){prep();slabs();reveal();coins();bg();hero();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
/* cards rendered later (goals, results, overlays) */
var mo=new MutationObserver(function(){clearTimeout(mo._t);mo._t=setTimeout(function(){prep();slabs();},250);});
mo.observe(document.body,{childList:true,subtree:true});
}catch(e){console&&console.warn('3D layer',e);}
})();
