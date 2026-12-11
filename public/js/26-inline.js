
/* Family tool: compact header after step 1, hide intro hero on the report */
(function(){
function box(){return document.getElementById('family-tool-inner')}
var _go=window.fmtoGoStep;window.fmtoGoStep=function(n){var r=_go.apply(this,arguments);var b=box();if(b){b.classList.remove('fmto-report');b.classList.toggle('fmto-compact',n>1)}return r};
var _gen=window.fmtoGenReport;window.fmtoGenReport=function(){var r=_gen.apply(this,arguments);var b=box();if(b){b.classList.add('fmto-report')}return r};
})();
