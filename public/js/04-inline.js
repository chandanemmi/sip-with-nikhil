
/* ── Webinar registration + payment. Edit WEBINAR_CFG only ──
   razorpayKey : your Razorpay Key ID (rzp_live_… / rzp_test_…). Leave '' until ready.
   sheetUrl    : (optional) Google Apps Script web-app URL that appends registrations to a Sheet.
   joinLink    : Meet/Zoom link shown after payment.
   slots       : [] = auto (next 3 Saturdays 7:00 PM IST). Or give your own: [{iso:'2026-12-20T19:00:00+05:30',label:'Sat 20 Dec, 7:00 PM IST'}] */
var WEBINAR_CFG={fee:49,title:'SIP & Mutual Fund Webinar',razorpayKey:'',sheetUrl:'',joinLink:'',durationMin:60,slots:[]};
var BK_SEL=0,BK_SLOTS=[];
(function(){
 var C=WEBINAR_CFG,el=document.getElementById('bk-slots');if(!el)return;
 document.getElementById('bk-badge').textContent='Webinar · ₹'+C.fee;
 document.getElementById('bk-go').textContent='Register & pay ₹'+C.fee;
 var sl=C.slots&&C.slots.length?C.slots:(function(){var o=[],d=new Date(),n=0;while(o.length<3&&n<60){d=new Date(d.getTime()+864e5);n++;
  var ist=new Date(d.getTime()+19800000);if(ist.getUTCDay()===6){var y=ist.getUTCFullYear(),m=('0'+(ist.getUTCMonth()+1)).slice(-2),dd=('0'+ist.getUTCDate()).slice(-2),iso=y+'-'+m+'-'+dd+'T19:00:00+05:30',t=new Date(iso);
  o.push({iso:iso,label:t.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'})+', 7:00 PM IST'});}}return o;})();
 BK_SLOTS=sl;
 el.innerHTML=sl.map(function(x,i){return '<button type="button" class="bk-slot'+(i===0?' on':'')+'" onclick="bkPick('+i+')">📅 '+x.label+'</button>';}).join('');
})();
function bkPick(i){BK_SEL=i;[].forEach.call(document.querySelectorAll('.bk-slot'),function(b,k){b.classList.toggle('on',k===i);});}
function bkMsg(t,c){var m=document.getElementById('bk-msg');m.className='bk-msg '+(c||'');m.textContent=t||'';}
function bkIcs(sl,name){var s=new Date(sl.iso),e=new Date(s.getTime()+WEBINAR_CFG.durationMin*60000),f=function(d){return d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');};
 var t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//sipwithnikhil//EN','BEGIN:VEVENT','UID:'+Date.now()+'@sipwithnikhil','DTSTAMP:'+f(new Date()),'DTSTART:'+f(s),'DTEND:'+f(e),'SUMMARY:'+WEBINAR_CFG.title,'DESCRIPTION:Webinar by Nikhil (sipwithnikhil).'+(WEBINAR_CFG.joinLink?' Join: '+WEBINAR_CFG.joinLink:''),'END:VEVENT','END:VCALENDAR'].join('\r\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='webinar.ics';document.body.appendChild(a);a.click();a.remove();}
function bkDone(r,d,sl){
 var rec={name:d.name,phone:d.phone,email:d.email,slot:sl.label,slotIso:sl.iso,amount:WEBINAR_CFG.fee,paymentId:r.razorpay_payment_id||'',time:new Date().toISOString()};
 if(WEBINAR_CFG.sheetUrl){try{fetch(WEBINAR_CFG.sheetUrl,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify(rec)});}catch(e){}}
 var ok=document.getElementById('bk-ok');document.getElementById('bk-form').style.display='none';
 var wa='https://wa.me/919731094521?text='+encodeURIComponent('Hi Nikhil, I registered for the webinar ('+sl.label+'). Name: '+d.name+'. Payment ID: '+rec.paymentId);
 ok.innerHTML='<h3>✅ You’re registered, '+d.name.replace(/</g,'')+'!</h3><div>Session: <b>'+sl.label+'</b><br>Paid: ₹'+WEBINAR_CFG.fee+(rec.paymentId?' · Payment ID '+rec.paymentId:'')+'<br>'+(WEBINAR_CFG.joinLink?'Join link: <a style="background:none;color:#0e3b30;padding:0;margin:0;text-decoration:underline" href="'+WEBINAR_CFG.joinLink+'" target="_blank" rel="noopener">'+WEBINAR_CFG.joinLink+'</a>':'The joining link will be sent to your WhatsApp and email before the session.')+'</div><button type="button" id="bk-ics">📅 Add to calendar</button><a href="'+wa+'" target="_blank" rel="noopener">Message Nikhil on WhatsApp</a>';
 ok.style.display='block';document.getElementById('bk-ics').onclick=function(){bkIcs(sl,d.name);};
}
function bkPay(e){if(e)e.preventDefault();
 var d={name:document.getElementById('bk-name').value.trim(),phone:document.getElementById('bk-phone').value.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''),email:document.getElementById('bk-email').value.trim()},sl=BK_SLOTS[BK_SEL];
 if(d.name.length<2)return bkMsg('Please enter your name.','err'),false;
 if(!/^[6-9]\d{9}$/.test(d.phone))return bkMsg('Enter a valid 10-digit Indian mobile number.','err'),false;
 if(!/^\S+@\S+\.\S+$/.test(d.email))return bkMsg('Enter a valid email address.','err'),false;
 if(!sl)return bkMsg('Please pick a session.','err'),false;
 if(!WEBINAR_CFG.razorpayKey)return bkMsg('Online payment is being set up. Please check back shortly.','warn'),false;
 var btn=document.getElementById('bk-go');btn.disabled=true;bkMsg('');
 function open(){var rz=new window.Razorpay({key:WEBINAR_CFG.razorpayKey,amount:WEBINAR_CFG.fee*100,currency:'INR',name:'sipwithnikhil',description:WEBINAR_CFG.title+' · '+sl.label,prefill:{name:d.name,email:d.email,contact:'+91'+d.phone},notes:{slot:sl.label,phone:d.phone},theme:{color:'#0e3b30'},
  handler:function(r){btn.disabled=false;bkDone(r,d,sl);},modal:{ondismiss:function(){btn.disabled=false;}}});
  rz.on&&rz.on('payment.failed',function(){btn.disabled=false;bkMsg('Payment failed. You have not been charged. Please try again.','err');});rz.open();}
 if(window.Razorpay)open();else{var sc=document.createElement('script');sc.src='https://checkout.razorpay.com/v1/checkout.js';sc.onload=open;sc.onerror=function(){btn.disabled=false;bkMsg('Could not load the payment window. Check your internet and try again.','err');};document.head.appendChild(sc);}
 return false;}
