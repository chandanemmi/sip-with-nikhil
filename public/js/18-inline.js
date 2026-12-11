
(function(){
  var REL_ICON={Self:'🧑',Spouse:'💑',Child:'🧒',Parent:'👴',Sibling:'🧑‍🤝‍🧑',Other:'👤'};
  var REL_TYPE={Self:'retirement',Spouse:'retirement',Child:'education',Parent:'custom',Sibling:'marriage',Other:'custom'};
  var members=[{id:'m-1',name:'Me',rel:'Self',age:0}], cnt=1, mFilter='all';
  window._goalMembers=members;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function mem(id){for(var i=0;i<members.length;i++)if(members[i].id===id)return members[i];return null;}
  function lab(m){return m.name+(m.rel==='Self'?'':' ('+m.rel+')');}
  function yearsFromAge(g,m){
    if(!m||!(m.age>0))return null;
    if(g.type==='education')return m.age<18?18-m.age:4;
    if(g.type==='marriage')return m.age<26?26-m.age:3;
    if(g.type==='retirement')return Math.max(1,60-m.age);
    return null;
  }
  function autoName(g){
    var m=mem(g.member);if(!m||g.nameEdited)return;
    var t=(GOAL_TYPES[g.type]||GOAL_TYPES.custom).label;
    g.name=m.rel==='Self'?(t+' Goal'):(m.name+'’s '+t);
  }
  function applyYears(g){
    if(g.yearsEdited)return false;
    var y=yearsFromAge(g,mem(g.member));
    if(y&&y!==g.years){g.years=y;return true;}
    return false;
  }
  function calc(g){
    var netR=Math.max(0,g.returnRate-_globalER);
    var fut=g.useInflation?g.targetAmt*Math.pow(1+g.inflationRate/100,g.years):g.targetAmt;
    var rem=Math.max(0,fut-g.savedAmt*Math.pow(1+netR/100,g.years));
    return {sip:goalSIPCalc(rem,g.years,netR),step:goalStepSIPCalc(rem,g.years,netR,g.stepUp),corpus:fut};
  }
  /* ── family bar ── */
  function renderFamily(){
    var el=document.getElementById('goal-family');if(!el)return;
    var rows=members.map(function(m){
      return '<div class="gfam-row">'
       +'<input type="text" value="'+esc(m.name)+'" placeholder="Name" oninput="gfamSet(\''+m.id+'\',\'name\',this.value)">'
       +'<select onchange="gfamSet(\''+m.id+'\',\'rel\',this.value)">'+Object.keys(REL_ICON).map(function(r){return '<option'+(m.rel===r?' selected':'')+'>'+r+'</option>';}).join('')+'</select>'
       +'<input type="number" min="0" max="100" value="'+(m.age||'')+'" placeholder="Age" oninput="gfamSet(\''+m.id+'\',\'age\',this.value)">'
       +'<button class="gfam-btn" onclick="gfamAddGoal(\''+m.id+'\')">＋ Goal</button>'
       +(m.id==='m-1'?'<span></span>':'<button class="gfam-btn gfam-rm" onclick="gfamRemove(\''+m.id+'\')" title="Remove">✕</button>')
       +'</div>';
    }).join('');
    var chips=['<button class="gtc'+(mFilter==='all'?' active':'')+'" onclick="gfamFilter(\'all\')">Everyone</button>'].concat(members.map(function(m){
      return '<button class="gtc'+(mFilter===m.id?' active':'')+'" onclick="gfamFilter(\''+m.id+'\')">'+REL_ICON[m.rel]+' '+esc(m.name||'—')+'</button>';})).join('');
    el.innerHTML='<div class="gfam"><div class="gfam-h"><div class="gfam-t">👨‍👩‍👧 Family members</div><div class="gfam-s">Add the people you are planning for, then give each goal an owner. Age sets the timeline for education, marriage &amp; retirement.</div></div>'
      +rows+'<button class="gfam-add" onclick="gfamAdd()">+ Add family member</button>'
      +'<div class="gfam-s" style="margin:.8rem 0 .3rem;font-weight:600;">Show goals for:</div><div class="gfam-chips">'+chips+'</div></div>';
  }
  function applyFilters(){
    document.querySelectorAll('.goal-card').forEach(function(card){
      var g=_goals.filter(function(x){return x.id===card.id;})[0];
      var okT=(_goalFilter==='all'||card.dataset.type===_goalFilter), okM=(mFilter==='all'||(g&&g.member===mFilter));
      card.style.display=(okT&&okM)?'':'none';
    });
  }
  /* ── per-goal "for" selector ── */
  function decorate(){
    _goals.forEach(function(g){
      if(!g.member||!mem(g.member))g.member='m-1';
      var card=document.getElementById(g.id);if(!card||card.querySelector('.goal-for'))return;
      var m=mem(g.member),y=yearsFromAge(g,m);
      var d=document.createElement('div');d.className='goal-for';
      d.innerHTML='<label>This goal is for</label><select onchange="gfamSetMember(\''+g.id+'\',this.value)">'+members.map(function(x){return '<option value="'+x.id+'"'+(x.id===g.member?' selected':'')+'>'+REL_ICON[x.rel]+' '+esc(lab(x))+(x.age>0?' · age '+x.age:'')+'</option>';}).join('')+'</select>'
        +(y&&!g.yearsEdited?'<div class="gnote">Timeline set from '+esc(m.name)+'’s age ('+m.age+'): '+y+' years. Edit “Years to Goal” to override.</div>':'');
      card.insertBefore(d,card.children[1]);
    });
    applyFilters();
  }
  /* ── per-member summary ── */
  function renderSummary(){
    var el=document.getElementById('goal-member-summary');if(!el)return;
    if(members.length<2||!_goals.length){el.innerHTML='';return;}
    var T={};members.forEach(function(m){T[m.id]={n:0,sip:0,step:0,corpus:0};});
    var all=0;
    _goals.forEach(function(g){var t=T[g.member]||T['m-1'];var c=calc(g);t.n++;t.sip+=c.sip;t.step+=c.step;t.corpus+=c.corpus;all+=c.sip;});
    el.innerHTML='<div class="gfam-sum">'+members.map(function(m){var t=T[m.id],sh=all>0?t.sip/all*100:0;
      return '<div class="gfam-card"><div style="display:flex;justify-content:space-between;align-items:center;"><b>'+REL_ICON[m.rel]+' '+esc(m.name||'—')+'</b><span class="gfam-s">'+m.rel+(m.age>0?' · '+m.age+' yrs':'')+'</span></div>'
        +'<div class="gfam-kv"><span>Goals</span><span>'+t.n+'</span></div><div class="gfam-kv"><span>Monthly SIP needed</span><span>'+fmt(t.sip)+'/mo</span></div><div class="gfam-kv"><span>With step-up (start)</span><span>'+fmt(t.step)+'/mo</span></div><div class="gfam-kv"><span>Total corpus target</span><span>'+fmt(t.corpus)+'</span></div>'
        +'<div class="gfam-track"><div style="width:'+sh.toFixed(0)+'%"></div></div><div class="gfam-s" style="margin-top:3px;">'+sh.toFixed(0)+'% of the family’s SIP</div></div>';}).join('')+'</div>';
  }
  function updateWA(){
    var wa=document.getElementById('goals-wa-btn');if(!wa||!_goals.length)return;
    var tot=0,st=0;_goals.forEach(function(g){var c=calc(g);tot+=c.sip;st+=c.step;});
    var by=members.map(function(m){var L=_goals.filter(function(g){return g.member===m.id;});return L.length?(m.name+': '+L.map(function(g){return GOAL_TYPES[g.type].icon+' '+g.name+' ('+g.years+' yrs)';}).join(', ')):null;}).filter(Boolean).join(' | ');
    wa.href='https://wa.me/919731094521?text='+encodeURIComponent('Hi Nikhil! I set up '+_goals.length+' goals for '+members.length+' family member(s) in the Goal Planner — '+by+'. Total SIP needed: '+fmt(tot)+'/mo flat, or '+fmt(st)+'/mo to start with a yearly step-up. I want help investing!');
  }
  /* ── wrap the original functions ── */
  var _rg=window.renderGoals;
  window.renderGoals=function(){_rg();decorate();renderSummary();};
  var _us=window.updateGoalSummary;
  window.updateGoalSummary=function(){_us();renderSummary();updateWA();};
  var _ag=window.addGoal;
  window.addGoal=function(t){_ag(t);var g=_goals[_goals.length-1];if(!g)return;g.member=(mFilter!=='all'&&mem(mFilter))?mFilter:'m-1';applyYears(g);autoName(g);renderGoals();};
  var _cg=window.changeGoalType;
  window.changeGoalType=function(id,t){_cg(id,t);var g=_goals.filter(function(x){return x.id===id;})[0];if(g){applyYears(g);autoName(g);renderGoals();}};
  var _uf=window.updateGoalField;
  window.updateGoalField=function(id,f,v){if(f==='years'){var g=_goals.filter(function(x){return x.id===id;})[0];if(g)g.yearsEdited=true;}_uf(id,f,v);};
  window.filterGoals=function(type,el){_goalFilter=type;document.querySelectorAll('.gtc').forEach(function(c){if(c.closest('.goal-type-chips'))c.classList.remove('active');});if(el)el.classList.add('active');applyFilters();};
  /* ── handlers used by the markup ── */
  window.gfamAdd=function(){cnt++;members.push({id:'m-'+cnt,name:'Family member '+(cnt-1),rel:'Child',age:0});renderFamily();renderGoals();};
  window.gfamRemove=function(id){
    var m=mem(id);if(!m||id==='m-1')return;
    var n=_goals.filter(function(g){return g.member===id;}).length;
    if(n&&!confirm(m.name+' has '+n+' goal(s). They will move to “Me”. Continue?'))return;
    _goals.forEach(function(g){if(g.member===id){g.member='m-1';autoName(g);}});
    members.splice(members.indexOf(m),1);if(mFilter===id)mFilter='all';renderFamily();renderGoals();
  };
  window.gfamSet=function(id,f,v){
    var m=mem(id);if(!m)return;
    if(f==='age')m.age=Math.max(0,parseInt(v)||0);else m[f]=v;
    _goals.forEach(function(g){if(g.member===id){applyYears(g);autoName(g);}});
    if(f==='rel'){renderFamily();}
    /* rebuild the goal cards (not the family bar, so typing keeps focus) */
    renderGoals();
  };
  window.gfamSetMember=function(id,mid){
    var g=_goals.filter(function(x){return x.id===id;})[0];if(!g)return;
    g.member=mid;applyYears(g);autoName(g);renderGoals();
  };
  window.gfamAddGoal=function(mid){
    var m=mem(mid);if(!m)return;var prev=mFilter;mFilter=mid;
    window.addGoal(REL_TYPE[m.rel]||'custom');mFilter=prev;
    renderFamily();
  };
  window.gfamFilter=function(id){mFilter=id;renderFamily();applyFilters();};
  /* ── mount ── */
  function mount(){
    var bar=document.getElementById('goals-summary');if(!bar||document.getElementById('goal-family'))return;
    var a=document.createElement('div');a.id='goal-family';bar.parentNode.insertBefore(a,bar);
    var b=document.createElement('div');b.id='goal-member-summary';bar.parentNode.insertBefore(b,bar.nextSibling);
    renderFamily();
  }
  mount();
  var _sc=window.showCalc;
  window.showCalc=function(id,e){_sc(id,e);if(id==='goals'){mount();renderGoals();}};
  if(_goals.length)renderGoals();
})();
