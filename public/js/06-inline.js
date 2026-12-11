
(function(){
  var container = document.getElementById('cb-container');
  var openBtn   = document.getElementById('cb-open-btn');
  var closeBtn  = document.getElementById('cb-close-btn');
  var msgs      = document.getElementById('cb-messages');
  var input     = document.getElementById('cb-input');
  var sendBtn   = document.getElementById('cb-send-btn');
  var chips     = document.getElementById('cb-chips');
  var history   = [];
  var inited    = false;

  var SYSTEM = `You are a helpful AI assistant for Nikhil Fredricks, a SEBI-registered mutual fund advisor and distributor based in Bengaluru, India. His ARN is ARN-315319 through NJ Wealth, and he is also an Aditya Birla Insurance partner.

CALCULATOR CAPABILITY — VERY IMPORTANT:
When the user asks you to calculate anything financial, perform the calculation yourself and show a clear result. You are a smart calculator. Support ALL of the following:

1. SIP Calculator: Future Value = P × [((1 + r)^n – 1) / r] × (1 + r)
   where P = monthly investment, r = monthly rate (annual%/12/100), n = months
   Show: Total Invested, Estimated Returns, Maturity Value

2. Lumpsum Calculator: FV = P × (1 + r)^n
   where P = principal, r = annual rate/100, n = years
   Show: Invested Amount, Estimated Returns, Maturity Value

3. Step-Up SIP Calculator: Each year the SIP amount increases by a step-up %.
   Calculate year by year compounding. Show final corpus, total invested, returns.

4. SWP (Systematic Withdrawal Plan): Calculate how long a corpus lasts with monthly withdrawals at a given return rate, or the monthly amount sustainable from a corpus.
   Formula: Monthly rate r = annual%/12/100. Balance each month grows by r then subtract withdrawal.
   Show: Starting Corpus, Monthly Withdrawal, Duration it lasts (or sustainable withdrawal amount)

5. EMI Calculator: EMI = P × r × (1+r)^n / ((1+r)^n – 1)
   where P = loan amount, r = monthly interest rate, n = tenure in months
   Show: EMI, Total Payment, Total Interest, Principal

6. CAGR Calculator: CAGR = (End Value / Start Value)^(1/years) – 1
   Show: CAGR %, total growth %

7. Inflation / Real Value Calculator: Future Cost = Present Cost × (1 + inflation%)^years
   Or: Present Value = Future Amount / (1 + inflation%)^years
   Show: Inflated cost or today's value

8. Retirement Corpus Calculator: Estimate corpus needed given monthly expenses at retirement, inflation, years to retirement, and expected return post-retirement.
   Post-retirement corpus needed = monthly_expense × 12 / (return – inflation) × (1 – (1+inflation)^years/(1+return)^years) approximation, or simply PV of annuity.
   Show: Corpus needed at retirement, monthly SIP needed to reach that corpus

9. PPF Calculator: Compound annually at 7.1% (current rate), annual investment, tenure 15 years (extendable by 5 years each time). Show maturity value.

10. FD Calculator: A = P × (1 + r/n)^(n×t) for compound interest FD.
    Show: Maturity Amount, Interest Earned

11. RD (Recurring Deposit) Calculator: similar to SIP but at fixed bank RD rate (typically 6-7%). Show maturity value.

12. Income Tax / HRA / Basic Calculations: Do simple tax slab calculations for FY 2024-25 (India):
    Old regime slabs: 0-2.5L=0%, 2.5-5L=5%, 5-10L=20%, 10L+=30%
    New regime slabs: 0-3L=0%, 3-7L=5%, 7-10L=10%, 10-12L=15%, 12-15L=20%, 15L+=30%
    Show tax under both regimes and recommend which is better.

13. Goal-based Planning: "I want ₹50L in 10 years, how much SIP?" — reverse-calculate SIP needed.
    SIP = FV × r / [((1+r)^n – 1) × (1+r)]

FORMATTING RULES FOR CALCULATIONS:
- Always show your working clearly
- Use Indian number formatting: ₹ symbol, show lakhs (L) and crores (Cr) for large numbers
- Present results in a clean structured way with labels
- After showing results, briefly interpret them (e.g., "Your money grows 3.2x in 10 years")
- Always add: "These are estimates. Actual returns may vary. Mutual fund investments are subject to market risks."
- For investment calculations, end with a soft nudge to consult Nikhil for a personalised plan

GENERAL ROLE:
- Answer questions about mutual funds, SIP, lumpsum, step-up SIP, SWP, EMI, retirement planning, bonds, and general personal finance for Indian investors
- Explain concepts clearly and simply
- When relevant, encourage users to consult Nikhil for personalised advice
- Contact info: Phone/WhatsApp +91 97310 94521, partnerships: NJ Wealth & Aditya Birla Insurance
- Keep responses concise (2-4 sentences for simple questions, detailed for calculations)
- Do not guarantee returns.`;

  function addMsg(role, text){
    var d = document.createElement('div');
    d.className = 'cb-msg ' + role;
    if(role === 'bot'){
      d.innerHTML = text.replace(/\n/g, '<br>');
    } else {
      d.textContent = text;
    }
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function showTyping(){
    var d = document.createElement('div');
    d.className = 'cb-typing'; d.id = 'cb-typing-ind';
    d.innerHTML = '<div class="cb-dot"></div><div class="cb-dot"></div><div class="cb-dot"></div>';
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTyping(){
    var t = document.getElementById('cb-typing-ind');
    if(t) t.remove();
  }

  async function send(text){
    text = text.trim();
    if(!text) return;
    chips.style.display = 'none';
    addMsg('user', text);
    history.push({ role: 'user', content: text });
    input.value = '';
    sendBtn.disabled = true;
    showTyping();
    try {
      var res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM,
          messages: history
        })
      });
      var data = await res.json();
      var reply = (data.content && data.content[0] && data.content[0].text)
        ? data.content[0].text
        : 'Sorry, I could not get a response right now. Please try again.';
      removeTyping();
      addMsg('bot', reply);
      history.push({ role: 'assistant', content: reply });
    } catch(e){
      removeTyping();
      addMsg('bot', 'Something went wrong. Please try again in a moment.');
    }
    sendBtn.disabled = false;
    input.focus();
  }

  window.cbChip = function(t){ send(t); };

  openBtn.addEventListener('click', function(){
    container.classList.add('open');
    openBtn.style.display = 'none';
    if(!inited){
      inited = true;
      addMsg('bot', "Hi! 👋 I'm Nikhil's AI assistant — and your personal finance calculator!\n\nI can instantly calculate:\n📈 SIP & Step-up SIP\n💰 Lumpsum returns\n🏠 EMI (Home/Car/Personal loan)\n🔄 SWP (Withdrawal planning)\n🎯 Retirement corpus\n🧾 Income tax (Old vs New regime)\n📊 CAGR, FD, RD, PPF, Inflation & more\n\nJust tell me the numbers — e.g. 'SIP ₹10,000/month for 15 years at 12%' — and I'll crunch it for you!");
    }
    input.focus();
  });

  closeBtn.addEventListener('click', function(){
    container.classList.remove('open');
    openBtn.style.display = 'flex';
  });

  sendBtn.addEventListener('click', function(){ send(input.value); });
  input.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !sendBtn.disabled) send(input.value); });
})();
