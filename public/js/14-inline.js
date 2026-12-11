
// ── Overlay reference counter ──
var _overlayCount = 0;
function overlayOpen(){
  _overlayCount++;
  if(_overlayCount === 1) document.body.style.overflow = 'hidden';
}
function overlayClose(){
  _overlayCount = Math.max(0, _overlayCount - 1);
  if(_overlayCount === 0) document.body.style.overflow = '';
}

// ── Custom confirm (replaces native confirm() everywhere) ──
var _confirmCallback = null;
function nwConfirm(msg, onOk) {
  _confirmCallback = onOk;
  document.getElementById('nw-confirm-msg').textContent = msg;
  document.getElementById('nw-confirm-overlay').classList.add('show');
  overlayOpen();
}
document.getElementById('nw-confirm-ok').addEventListener('click', function(){
  document.getElementById('nw-confirm-overlay').classList.remove('show');
  overlayClose();
  if(typeof _confirmCallback === 'function') _confirmCallback();
  _confirmCallback = null;
});
document.getElementById('nw-confirm-cancel').addEventListener('click', function(){
  document.getElementById('nw-confirm-overlay').classList.remove('show');
  overlayClose();
  _confirmCallback = null;
});

// ── Unified ESC key handler ──
document.addEventListener('keydown', function(e){
  if(e.key !== 'Escape') return;
  // Close in reverse z-index order: highest first
  var confirmOverlay = document.getElementById('nw-confirm-overlay');
  if(confirmOverlay && confirmOverlay.classList.contains('show')){
    confirmOverlay.classList.remove('show'); overlayClose(); _confirmCallback=null; return;
  }
  var pdfOverlay = document.getElementById('pdf-overlay');
  if(pdfOverlay && pdfOverlay.classList.contains('show')){ closePdfModal(); return; }
  var ulipIllusOverlay = document.getElementById('ulip-illus-overlay');
  if(ulipIllusOverlay && ulipIllusOverlay.classList.contains('show')){ closeULIPIllusModal(); return; }
  var notifOverlay = document.getElementById('notif-overlay');
  if(notifOverlay && notifOverlay.classList.contains('show')){
    var settingsPanel = document.getElementById('notif-settings-panel');
    if(settingsPanel && settingsPanel.classList.contains('show')){ nCloseSettings(); return; }
    closeNotifPanel(); return;
  }
  var ptModal = document.getElementById('pt-modal-overlay');
  if(ptModal && ptModal.classList.contains('show')){ ptCloseModal(); return; }
  var ptOverlay = document.getElementById('portfolio-overlay');
  if(ptOverlay && ptOverlay.classList.contains('show')){ closePortfolio(); return; }
  var resOverlay = document.getElementById('research-overlay');
  if(resOverlay && resOverlay.classList.contains('show')){ closeResearch(); return; }
  var authOverlay = document.getElementById('auth-overlay');
  if(authOverlay && authOverlay.classList.contains('show')){ closeAuth(); return; }
  var dashOverlay = document.getElementById('dash-overlay');
  if(dashOverlay && dashOverlay.classList.contains('show')){ closeDashboard(); return; }
});

// ── Unified DOMContentLoaded init ──
document.addEventListener('DOMContentLoaded', function(){
  // Auth nav state
  if(typeof updateNavAuth === 'function') updateNavAuth();
  // Notification badges
  if(typeof nUpdateBadges === 'function') nUpdateBadges();
  // Auto notification check after load
  setTimeout(function(){ if(typeof nAutoCheck === 'function') nAutoCheck(); }, 2000);
  // Slider number inputs
  setTimeout(function(){ if(typeof enhanceAllSliders === 'function') enhanceAllSliders(); }, 150);
  // Pre-fill PDF form from active SIP calculator values
  setTimeout(function(){
    var sipAmt = document.getElementById('s-amt');
    var sipRate= document.getElementById('s-rate');
    var sipYr  = document.getElementById('s-yr');
    var pfSip  = document.getElementById('pf-sip');
    var pfRate = document.getElementById('pf-rate');
    var pfYrs  = document.getElementById('pf-years');
    if(sipAmt && pfSip  && !pfSip.value)  pfSip.value  = sipAmt.value;
    if(sipRate && pfRate && !pfRate.value) pfRate.value = sipRate.value;
    if(sipYr   && pfYrs  && !pfYrs.value) pfYrs.value  = sipYr.value;
  }, 600);
});
