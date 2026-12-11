
/* Calculator navigation: group the 32 pills + slider fill */
(function(){
var nav=document.querySelector('#calculators .calc-nav');
if(nav&&!nav.querySelector('.cn-group')){
var G=[['Invest',['sip','sipdelay','dailysip','lump','yearlylump','stepup']],['Withdraw',['swp','yearlywd','pwithdraw','sipincome']],['Goals',['goals','retire','expense','house','car','bike','alloc']],['Loans',['emi','revemi']],['Compare',['fdvsmf','sipvsstepup','funddiff','inflation','infl']],['Insurance',['terminsure','ulip','ulipmfdiff','insmfdiff','endowrate','gip','moneyback','gwp']],['SBI',['sbi']],['Bonds',['bond']],['LIC',['lic']]];
var btns={};[].slice.call(nav.querySelectorAll('.calc-nav-btn')).forEach(function(b){btns[b.id.replace('cn-','')]=b});
var used={},frag=document.createDocumentFragment();
G.forEach(function(g){var row=document.createElement('div');row.className='cn-group';var l=document.createElement('div');l.className='cn-group-label';l.textContent=g[0];var p=document.createElement('div');p.className='cn-group-pills';
g[1].forEach(function(k){if(btns[k]){p.appendChild(btns[k]);used[k]=1}});row.appendChild(l);row.appendChild(p);frag.appendChild(row)});
var rest=Object.keys(btns).filter(function(k){return !used[k]});
if(rest.length){var row=document.createElement('div');row.className='cn-group';row.innerHTML='<div class="cn-group-label">More</div>';var p=document.createElement('div');p.className='cn-group-pills';rest.forEach(function(k){p.appendChild(btns[k])});row.appendChild(p);frag.appendChild(row)}
nav.appendChild(frag);
}
function fill(){var ps=document.querySelectorAll('.calc-panel.active input[type=range]');for(var i=0;i<ps.length;i++){var r=ps[i],mn=+r.min||0,mx=+r.max||100,v=+r.value,pc=mx>mn?(v-mn)/(mx-mn)*100:0;r.style.setProperty('--p',pc+'%')}}
document.addEventListener('input',fill,true);document.addEventListener('click',function(){setTimeout(fill,30)},true);setInterval(fill,400);fill();
})();
