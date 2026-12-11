
// === MANUAL INPUT ENHANCEMENT FOR ALL CALCULATORS ===
(function() {
  // Map of range input IDs to their display config
  // We'll auto-detect by scanning slider rows after DOM is ready
  
  function formatVal(rangeEl) {
    var v = parseFloat(rangeEl.value);
    var id = rangeEl.id;
    // Detect unit from sibling display span
    var row = rangeEl.closest('.slider-row');
    if (!row) return { val: v, unit: '', isRupee: false, isTxt: false };
    var dispSpan = row.querySelector('.slider-val');
    if (!dispSpan) return { val: v, unit: '', isRupee: false, isTxt: false };
    var html = dispSpan.innerHTML;
    var isRupee = html.indexOf('₹') !== -1;
    var isTxt = false;
    var unit = '';
    if (html.indexOf('yrs') !== -1 || html.indexOf('yrs') !== -1) { unit = 'yrs'; isTxt = true; }
    if (html.indexOf('%') !== -1) { unit = '%'; isTxt = true; }
    return { val: v, isRupee: isRupee, unit: unit, isTxt: isTxt };
  }

  function addNumInput(rangeEl) {
    var row = rangeEl.closest('.slider-row');
    if (!row) return;
    var dispSpan = row.querySelector('.slider-val');
    if (!dispSpan) return;

    // Determine suffix
    var html = dispSpan.innerHTML || '';
    var suffix = '';
    var prefix = '';
    if (html.indexOf('₹') !== -1) prefix = '₹';
    if (html.indexOf('%') !== -1) suffix = '%';
    if (html.indexOf(' yrs') !== -1) suffix = ' yrs';

    // Create wrap
    var wrap = document.createElement('span');
    wrap.className = 'num-input-wrap';

    if (prefix) {
      var preSpan = document.createElement('span');
      preSpan.className = 'num-input-unit';
      preSpan.textContent = prefix;
      wrap.appendChild(preSpan);
    }

    var inp = document.createElement('input');
    inp.type = 'number';
    inp.className = 'num-input';
    inp.value = rangeEl.value;
    inp.min = rangeEl.min;
    inp.max = rangeEl.max;
    inp.step = 'any';
    wrap.appendChild(inp);

    if (suffix.trim()) {
      var sufSpan = document.createElement('span');
      sufSpan.className = 'num-input-unit';
      sufSpan.textContent = suffix;
      wrap.appendChild(sufSpan);
    }

    // Insert after the dispSpan inside slider-label
    var labelDiv = row.querySelector('.slider-label');
    if (labelDiv) {
      labelDiv.appendChild(wrap);
    }

    // Sync: range → number input
    rangeEl.addEventListener('input', function() {
      inp.value = rangeEl.value;
    });

    // Sync: number input → range (and trigger oninput)
    inp.addEventListener('input', function() {
      var v = parseFloat(inp.value);
      if (isNaN(v)) return;
      var mn = parseFloat(rangeEl.min);
      var mx = parseFloat(rangeEl.max);
      // Clamp only to min/max, not to step
      if (v < mn) v = mn;
      if (v > mx) v = mx;
      // Set range value (will snap to nearest step visually, but calc uses real value)
      rangeEl.value = v;
      // Override the display span value used by calc functions
      rangeEl._manualValue = v;
      // Fire the oninput handler on the range
      var ev = new Event('input', { bubbles: true });
      rangeEl.dispatchEvent(ev);
    });

    inp.addEventListener('blur', function() {
      var v = parseFloat(inp.value);
      if (isNaN(v)) { inp.value = rangeEl._manualValue || rangeEl.value; return; }
      var mn = parseFloat(rangeEl.min);
      var mx = parseFloat(rangeEl.max);
      if (v < mn) v = mn;
      if (v > mx) v = mx;
      inp.value = v;
      rangeEl.value = v;
      rangeEl._manualValue = v;
      var ev = new Event('input', { bubbles: true });
      rangeEl.dispatchEvent(ev);
    });

    inp.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') inp.blur();
    });
  }

  function enhanceAllSliders() {
    // Inputs are now built directly into HTML — no-op
  }

  // expose as window alias for any inline handlers
  window.getRealVal = getRealVal;
  window.enhanceAllSliders = enhanceAllSliders;
})();
