"use client";

import { useState, useMemo } from "react";
import styles from "./Calculator.module.css";
import TaxInputBox from "./common/TaxInputBox";
import TaxNoteBox from "./common/TaxNoteBox";

// ─────────────────────────────────────────────
//  FORMATTERS
// ─────────────────────────────────────────────
const fmt = (n) => {
  n = Math.round(n);
  if (n >= 10_000_000) return "₹" + (n / 10_000_000).toFixed(2) + " Cr";
  if (n >= 100_000) return "₹" + (n / 100_000).toFixed(2) + " L";
  return "₹" + n.toLocaleString("en-IN");
};

// ─────────────────────────────────────────────
//  CALCULATION FUNCTIONS
// ─────────────────────────────────────────────
const calcSIP = (amt, rate, yrs) => {
  const mr = rate / 100 / 12,
    n = yrs * 12;
  const fv = amt * (((Math.pow(1 + mr, n) - 1) / mr) * (1 + mr));
  const invested = amt * n;
  return {
    fv: Math.round(fv),
    invested: Math.round(invested),
    returns: Math.round(fv - invested),
  };
};

const calcLump = (amt, rate, yrs) => {
  const fv = amt * Math.pow(1 + rate / 100, yrs);
  return { fv: Math.round(fv), invested: amt, returns: Math.round(fv - amt) };
};

const calcStepup = (amt, step, rate, yrs) => {
  const mr = rate / 100 / 12;
  let fv = 0,
    invested = 0,
    cur = amt;
  for (let y = 0; y < yrs; y++) {
    for (let m = 0; m < 12; m++) {
      fv = (fv + cur) * (1 + mr);
      invested += cur;
    }
    cur *= 1 + step / 100;
  }
  return {
    fv: Math.round(fv),
    invested: Math.round(invested),
    returns: Math.round(fv - invested),
    finalSip: Math.round(cur / (1 + step / 100)),
  };
};

const calcSWP = (corpus, wd, rate, yrs) => {
  const mr = rate / 100 / 12;
  let c = corpus,
    tot = 0;
  for (let i = 0; i < yrs * 12; i++) {
    c = c * (1 + mr) - wd;
    tot += wd;
    if (c <= 0) break;
  }
  return {
    totalWithdrawn: Math.round(tot),
    remaining: Math.max(0, Math.round(c)),
    status: c > 0 ? "Corpus Active" : "Corpus Depleted",
  };
};

const calcEMI = (p, rate, yrs) => {
  const mr = rate / 100 / 12,
    n = yrs * 12;
  const emi = (p * mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1);
  return {
    emi: Math.round(emi),
    interest: Math.round(emi * n - p),
    total: Math.round(emi * n),
  };
};

interface RetireCalcResult {
  corpus: number;
  sip: number;
}

const calcRetire = (
  age: number,
  retAge: number,
  exp: number,
  inf: number,
  rate: number
): RetireCalcResult => {
  const ytr = retAge - age,
    mr = rate / 100 / 12;
  const futExp = exp * Math.pow(1 + inf / 100, ytr);
  const retYrs = 85 - retAge,
    n = retYrs * 12;
  const corpus = futExp * ((Math.pow(1 + mr, n) - 1) / (mr * (1 + mr)));
  const n2 = ytr * 12,
    sip = corpus / (((Math.pow(1 + mr, n2) - 1) / mr) * (1 + mr));
  return { corpus: Math.round(corpus), sip: Math.round(sip) };
};

interface GoalSIPResult {
  sip: number;
  lump: number;
}

const calcGoalSIP = (
  goal: number,
  yrs: number,
  rate: number
): GoalSIPResult => {
  const mr = rate / 100 / 12,
    n = yrs * 12;
  if (n <= 0) return { sip: 0, lump: goal };
  const sip = (goal * mr) / (Math.pow(1 + mr, n) - 1);
  const lump = goal / Math.pow(1 + mr, n);
  return { sip: Math.round(sip), lump: Math.round(lump) };
};

const calcStepUpGoal = (goal, yrs, rate) => {
  const mr = rate / 100 / 12,
    stepup = 0.07;
  if (yrs <= 0) return { start: goal, final: goal };
  let lo = 1,
    hi = goal;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    let fv = 0,
      m = mid;
    for (let y = 0; y < yrs; y++) {
      for (let mo = 0; mo < 12; mo++) {
        fv = (fv + m) * (1 + mr);
      }
      m *= 1 + stepup;
    }
    fv < goal ? (lo = mid) : (hi = mid);
  }
  const start = (lo + hi) / 2;
  return {
    start: Math.round(start),
    final: Math.round(start * Math.pow(1 + stepup, yrs - 1)),
  };
};

// ─────────────────────────────────────────────
//  SHARED UI COMPONENTS
// ─────────────────────────────────────────────
const SliderInput = ({
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix = "",
  suffix = "",
}) => {
  const [local, setLocal] = useState(String(value));

  const handleSlider = (e) => {
    const v = Number(e.target.value);
    setLocal(String(v));
    onChange(v);
  };
  const handleInput = (e) => {
    setLocal(e.target.value);
    const v = Number(e.target.value);
    if (!isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
  };
  const handleBlur = () => {
    let v = Number(local);
    if (isNaN(v)) v = min;
    v = Math.min(max, Math.max(min, v));
    setLocal(String(v));
    onChange(v);
  };

  return (
    <div className={styles.sliderRow}>
      <div className={styles.sliderLabel}>
        <span>{label}</span>
        <div className={styles.numInputWrap}>
          {prefix && <span className={styles.inputAffix}>{prefix}</span>}
          <input
            type="number"
            value={local}
            min={min}
            max={max}
            step={step}
            onChange={handleInput}
            onBlur={handleBlur}
            className={styles.numInput}
            style={{ width: value >= 100000 ? "80px" : "60px" }}
          />
          {suffix && <span className={styles.inputAffix}>{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleSlider}
      />
      <div className={styles.sliderRange}>
        <span>
          {prefix}
          {min.toLocaleString("en-IN")}
          {suffix}
        </span>
        <span>
          {prefix}
          {max.toLocaleString("en-IN")}
          {suffix}
        </span>
      </div>
    </div>
  );
};

const ResCard = ({ label, value, color }) => (
  <div className={styles.resCard}>
    <div className={styles.resLabel}>{label}</div>
    <div className={styles.resValue} style={color ? { color } : {}}>
      {value}
    </div>
  </div>
);

const ProgressBar = ({
  a,
  b,
  aColor = "#1D9E75",
  bColor = "#ef4444",
  aLabel = "Invested",
  bLabel = "Returns",
}) => {
  const total = a + b;
  const aPct = total > 0 ? Math.round((a / total) * 100) : 50;
  return (
    <div className={styles.progressWrap}>
      <div className={styles.progressTrack}>
        <div
          className={styles.progressA}
          style={{ width: aPct + "%", background: aColor }}
        />
        <div
          className={styles.progressB}
          style={{ width: 100 - aPct + "%", background: bColor }}
        />
      </div>
      <div className={styles.progressLegend}>
        <span className={styles.legendItem}>
          <span className={styles.legendDot} style={{ background: aColor }} />
          {aLabel} ({aPct}%)
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendDot} style={{ background: bColor }} />
          {bLabel} ({100 - aPct}%)
        </span>
      </div>
    </div>
  );
};

const InfoBox = ({
  title,
  titleColor = "#157a5a",
  bgColor = "#e8f7f2",
  children,
}) => (
  <div className={styles.infoBox} style={{ background: bgColor }}>
    <div className={styles.infoBoxTitle} style={{ color: titleColor }}>
      {title}
    </div>
    {children}
  </div>
);

const SubTabBar = ({ tabs, active, onChange }) => (
  <div className={styles.subTabBar}>
    {tabs.map((t) => (
      <button
        key={t.id}
        onClick={() => onChange(t.id)}
        className={`${styles.subTab} ${
          active === t.id ? styles.subTabActive : ""
        }`}
      >
        {t.label}
      </button>
    ))}
  </div>
);

const Note = ({ children }) => <p className={styles.note}>{children}</p>;

// ─────────────────────────────────────────────
//  DONUT CHART
// ─────────────────────────────────────────────
const DonutChart = ({ segments }) => {
  interface DonutSegment {
    label: string;
    pct: number;
    color: string;
  }

  const total = segments.reduce((s: number, x: DonutSegment) => s + x.pct, 0);
  let angle = -Math.PI / 2;
  interface DonutSegment {
    label: string;
    pct: number;
    color: string;
  }

  const paths = segments.map((seg: DonutSegment, i: number) => {
    const a = (seg.pct / total) * 2 * Math.PI;
    const ea = angle + a;
    const cx = 80,
      cy = 80,
      r = 62,
      ir = 38;
    const x1 = cx + r * Math.cos(angle),
      y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(ea),
      y2 = cy + r * Math.sin(ea);
    const ix1 = cx + ir * Math.cos(angle),
      iy1 = cy + ir * Math.sin(angle);
    const ix2 = cx + ir * Math.cos(ea),
      iy2 = cy + ir * Math.sin(angle);
    const lg = a > Math.PI ? 1 : 0;
    const d = `M ${ix1} ${iy1} L ${x1} ${y1} A ${r} ${r} 0 ${lg} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${ir} ${ir} 0 ${lg} 0 ${ix1} ${iy1} Z`;
    angle = ea;
    return <path key={i} d={d} fill={seg.color} opacity="0.9" />;
  });
  return (
    <svg
      width="160"
      height="160"
      viewBox="0 0 160 160"
      className={styles.donut}
    >
      {paths}
      <text
        x="80"
        y="76"
        textAnchor="middle"
        fontSize="10"
        fill="#999"
        fontFamily="DM Sans, sans-serif"
      >
        Allocation
      </text>
      <text
        x="80"
        y="90"
        textAnchor="middle"
        fontSize="13"
        fill="#1a1a18"
        fontWeight="600"
        fontFamily="DM Serif Display, serif"
      >
        {segments.length} Funds
      </text>
    </svg>
  );
};

// ─────────────────────────────────────────────
//  INDIVIDUAL CALCULATORS
// ─────────────────────────────────────────────
const SIPCalc = ({ expenseRatio, ltcgTax }) => {
  const [amt, setAmt] = useState(5000);
  const [rate, setRate] = useState(12);
  const [yrs, setYrs] = useState(10);
  const r = useMemo(() => {
    const grossRate = rate - expenseRatio; // Adjust rate for Expense Ratio
    const monthlyRate = grossRate / 100 / 12;
    const n = yrs * 12;

    // Future Value Calculation
    const fv =
      amt *
      (((Math.pow(1 + monthlyRate, n) - 1) / monthlyRate) * (1 + monthlyRate));
    const invested = amt * n;
    const returns = fv - invested;

    // Apply Taxes
    const taxableReturns = returns > 0 ? returns : 0;
    const ltcg = (ltcgTax / 100) * taxableReturns;
    const netRate = rate - expenseRatio; // Net return rate after Expense Ratio

    return {
      fv: Math.round(fv - ltcg), // Final Value after Taxes
      invested: Math.round(invested),
      returns: Math.round(returns - ltcg), // Returns after Taxes
      grossRate,
      netRate,
      ltcgTaxAmount: Math.round(ltcg),
    };
  }, [amt, rate, yrs, expenseRatio, , ltcgTax]);
  return (
    <>
      <SliderInput
        label="Monthly Investment"
        value={amt}
        onChange={setAmt}
        min={500}
        max={100000}
        step={500}
        prefix="₹"
      />
      <SliderInput
        label="Expected Annual Returns"
        value={rate}
        onChange={setRate}
        min={6}
        max={20}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Time Period"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={40}
        step={1}
        suffix=" yrs"
      />
      <div className={styles.results}>
        <ResCard
          label="Invested"
          value={`₹${r.invested.toLocaleString("en-IN")}`}
          color="#1D9E75"
        />
        <ResCard
          label="Returns"
          value={`₹${r.returns.toLocaleString("en-IN")}`}
          color="#1D9E75"
        />
        <ResCard
          label="Total Value"
          value={`₹${r.fv.toLocaleString("en-IN")}`}
          color="#1D9E75"
        />
      </div>
      <TaxNoteBox
        expenseRatio={expenseRatio}
        netReturn={r.netRate}
        grossReturn={r.grossRate}
        ltcgTax={ltcgTax}
        finalValue={`₹${r.fv.toLocaleString("en-IN")}`}
        taxAmount={`₹${r.ltcgTaxAmount.toLocaleString("en-IN")}`}
      />
      <ProgressBar
        a={r.invested}
        b={r.returns}
        aLabel="Invested"
        bLabel="Returns"
      />
    </>
  );
};

const LumpCalc = ({ expenseRatio, ltcgTax }) => {
  const [amt, setAmt] = useState(100000);
  const [rate, setRate] = useState(12);
  const [yrs, setYrs] = useState(10);
  const r = useMemo(() => {
    const grossRate = rate; // Gross return rate
    const netRate = rate - expenseRatio; // Net return rate after Expense Ratio
    const fv = amt * Math.pow(1 + netRate / 100, yrs);
    const invested = amt;
    const returns = fv - invested;

    // Apply Taxes
    const taxableReturns = returns > 0 ? returns : 0;
    const ltcg = (ltcgTax / 100) * taxableReturns;

    return {
      fv: Math.round(fv - ltcg), // Final Value after Taxes
      invested: Math.round(invested),
      returns: Math.round(returns - ltcg), // Returns after Taxes
      grossRate,
      netRate,
      ltcgTaxAmount: Math.round(ltcg),
    };
  }, [amt, rate, yrs, expenseRatio, ltcgTax]);
  return (
    <>
      <SliderInput
        label="Investment Amount"
        value={amt}
        onChange={setAmt}
        min={5000}
        max={5000000}
        step={5000}
        prefix="₹"
      />
      <SliderInput
        label="Expected Annual Returns"
        value={rate}
        onChange={setRate}
        min={6}
        max={20}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Time Period"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={40}
        step={1}
        suffix=" yrs"
      />
      <div className={styles.results}>
        <ResCard label="Invested" value={fmt(r.invested)} color="#000" />
        <ResCard label="Est. Returns" value={fmt(r.returns)} color="#1D9E75" />
        <ResCard label="Total Value" value={fmt(r.fv)} color="#1D9E75" />
      </div>
      <TaxNoteBox
        expenseRatio={expenseRatio}
        netReturn={r.netRate}
        grossReturn={r.grossRate}
        ltcgTax={ltcgTax}
        finalValue={`₹${r.fv.toLocaleString("en-IN")}`}
        taxAmount={`₹${r.ltcgTaxAmount.toLocaleString("en-IN")}`}
      />
      <ProgressBar
        a={r.invested}
        b={r.returns}
        aLabel="Invested"
        bLabel="Returns"
      />
    </>
  );
};

const StepupCalc = ({ expenseRatio, ltcgTax }) => {
  const [amt, setAmt] = useState(5000);
  const [step, setStep] = useState(10);
  const [rate, setRate] = useState(12);
  const [yrs, setYrs] = useState(10);
  const r = useMemo(() => {
    const grossRate = rate; // Gross return rate
    const netRate = rate - expenseRatio; // Net return rate after Expense Ratio
    const mr = netRate / 100 / 12;
    let fv = 0,
      invested = 0,
      cur = amt;

    for (let y = 0; y < yrs; y++) {
      for (let m = 0; m < 12; m++) {
        fv = (fv + cur) * (1 + mr);
        invested += cur;
      }
      cur *= 1 + step / 100;
    }

    const returns = fv - invested;

    // Apply Taxes
    const taxableReturns = returns > 0 ? returns : 0;
    const ltcg = (ltcgTax / 100) * taxableReturns;

    return {
      fv: Math.round(fv - ltcg), // Final Value after Taxes
      invested: Math.round(invested),
      returns: Math.round(returns - ltcg), // Returns after Taxes
      grossRate,
      netRate,
      ltcgTaxAmount: Math.round(ltcg),
      finalSip: Math.round(cur / (1 + step / 100)),
    };
  }, [amt, step, rate, yrs, expenseRatio, ltcgTax]);
  return (
    <>
      <SliderInput
        label="Initial Monthly SIP"
        value={amt}
        onChange={setAmt}
        min={500}
        max={100000}
        step={500}
        prefix="₹"
      />
      <SliderInput
        label="Annual Step-up %"
        value={step}
        onChange={setStep}
        min={1}
        max={30}
        step={1}
        suffix="%"
      />
      <SliderInput
        label="Expected Annual Returns"
        value={rate}
        onChange={setRate}
        min={6}
        max={20}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Time Period"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={40}
        step={1}
        suffix=" yrs"
      />
      <div className={`${styles.results} ${styles.results4}`}>
        <ResCard label="Total Invested" value={fmt(r.invested)} color="#000" />
        <ResCard label="Returns" value={fmt(r.returns)} color="#1D9E75" />
        <ResCard label="Total Value" value={fmt(r.fv)} color="#1D9E75" />
        <ResCard label="Final SIP" value={fmt(r.finalSip)} color="#000" />
      </div>
      <TaxNoteBox
        expenseRatio={expenseRatio}
        netReturn={r.netRate}
        grossReturn={r.grossRate}
        ltcgTax={ltcgTax}
        finalValue={`₹${r.fv.toLocaleString("en-IN")}`}
        taxAmount={`₹${r.ltcgTaxAmount.toLocaleString("en-IN")}`}
      />
      <ProgressBar
        a={r.invested}
        b={r.returns}
        aLabel="Invested"
        bLabel="Returns"
      />
      <Note>
        *Step-up SIP leverages salary increments to accelerate wealth creation
        vs a flat SIP.
      </Note>
    </>
  );
};

const SWPCalc = ({ expenseRatio, ltcgTax }) => {
  const [corpus, setCorpus] = useState(1000000);
  const [wd, setWd] = useState(10000);
  const [rate, setRate] = useState(8);
  const [yrs, setYrs] = useState(10);

  const r = useMemo(() => {
    const grossRate = rate; // Gross return rate
    const netRate = rate - expenseRatio; // Net return rate after Expense Ratio
    const mr = netRate / 100 / 12;
    let c = corpus,
      tot = 0;

    for (let i = 0; i < yrs * 12; i++) {
      c = c * (1 + mr) - wd;
      tot += wd;
      if (c <= 0) break;
    }

    const taxableReturns = tot > corpus ? tot - corpus : 0;
    const ltcg = (ltcgTax / 100) * taxableReturns;

    return {
      totalWithdrawn: Math.round(tot - ltcg),
      remaining: Math.max(0, Math.round(c)),
      status: c > 0 ? "Corpus Active" : "Corpus Depleted",
      grossRate,
      netRate,
      ltcgTaxAmount: Math.round(ltcg),
    };
  }, [corpus, wd, rate, yrs, expenseRatio, ltcgTax]);

  return (
    <>
      <SliderInput
        label="Initial Investment"
        value={corpus}
        onChange={setCorpus}
        min={100000}
        max={10000000}
        step={50000}
        prefix="₹"
      />
      <SliderInput
        label="Monthly Withdrawal"
        value={wd}
        onChange={setWd}
        min={1000}
        max={200000}
        step={1000}
        prefix="₹"
      />
      <SliderInput
        label="Expected Annual Returns"
        value={rate}
        onChange={setRate}
        min={4}
        max={15}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Withdrawal Period"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={30}
        step={1}
        suffix=" yrs"
      />
      <div className={styles.results}>
        <ResCard
          label="Total Withdrawn"
          value={fmt(r.totalWithdrawn)}
          color="#1D9E75"
        />
        <ResCard
          label="Remaining Corpus"
          value={fmt(r.remaining)}
          color="#000"
        />
        <ResCard
          label="Status"
          value={r.status}
          color={r.status === "Corpus Active" ? "#1D9E75" : "#ef4444"}
        />
      </div>
      <TaxNoteBox
        expenseRatio={expenseRatio}
        netReturn={r.netRate}
        grossReturn={r.grossRate}
        ltcgTax={ltcgTax}
        finalValue={`₹${r.totalWithdrawn.toLocaleString("en-IN")}`}
        taxAmount={`₹${r.ltcgTaxAmount.toLocaleString("en-IN")}`}
      />
    </>
  );
};

const EMICalc = () => {
  const [p, setP] = useState(1000000);
  const [rate, setRate] = useState(8.5);
  const [yrs, setYrs] = useState(10);
  const r = useMemo(() => calcEMI(p, rate, yrs), [p, rate, yrs]);
  const prinPct = Math.round((p / (p + r.interest)) * 100);
  return (
    <>
      <SliderInput
        label="Loan Amount"
        value={p}
        onChange={setP}
        min={50000}
        max={10000000}
        step={50000}
        prefix="₹"
      />
      <SliderInput
        label="Annual Interest Rate"
        value={rate}
        onChange={setRate}
        min={5}
        max={20}
        step={0.1}
        suffix="%"
      />
      <SliderInput
        label="Loan Tenure"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={30}
        step={1}
        suffix=" yrs"
      />
      <div className={styles.results}>
        <ResCard label="Monthly EMI" value={fmt(r.emi)} color="#1D9E75" />
        <ResCard
          label="Total Interest"
          value={fmt(r.interest)}
          color="#ef4444"
        />
        <ResCard label="Total Payment" value={fmt(r.total)} color="#000" />
      </div>
      <ProgressBar
        a={p}
        b={r.interest}
        aColor="#1D9E75"
        bColor="#ef4444"
        aLabel={`Principal (${prinPct}%)`}
        bLabel={`Interest (${100 - prinPct}%)`}
      />
    </>
  );
};

const RetireCalc = () => {
  const [age, setAge] = useState(30);
  const [retAge, setRetAge] = useState(60);
  const [exp, setExp] = useState(30000);
  const [inf, setInf] = useState(6);
  const [rate, setRate] = useState(12);
  const r = useMemo(
    () => calcRetire(age, retAge, exp, inf, rate),
    [age, retAge, exp, inf, rate]
  );
  return (
    <>
      <SliderInput
        label="Current Age"
        value={age}
        onChange={setAge}
        min={20}
        max={55}
        step={1}
        suffix=" yrs"
      />
      <SliderInput
        label="Retirement Age"
        value={retAge}
        onChange={setRetAge}
        min={45}
        max={70}
        step={1}
        suffix=" yrs"
      />
      <SliderInput
        label="Monthly Expenses Today"
        value={exp}
        onChange={setExp}
        min={10000}
        max={500000}
        step={5000}
        prefix="₹"
      />
      <SliderInput
        label="Expected Inflation Rate"
        value={inf}
        onChange={setInf}
        min={3}
        max={10}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Expected Investment Returns"
        value={rate}
        onChange={setRate}
        min={6}
        max={18}
        step={0.5}
        suffix="%"
      />
      <div className={`${styles.results} ${styles.results2}`}>
        <ResCard
          label="Corpus Needed at Retirement"
          value={fmt(r.corpus)}
          color="#1D9E75"
        />
        <ResCard
          label="Monthly SIP Required"
          value={fmt(r.sip)}
          color="#1D9E75"
        />
      </div>
      <Note>
        *Life expectancy assumed at 85. Actual corpus may vary with inflation
        and market returns.
      </Note>
    </>
  );
};

const ExpenseCalc = () => {
  const [income, setIncome] = useState(50000);
  const [housing, setHousing] = useState(10000);
  const [food, setFood] = useState(8000);
  const [trans, setTrans] = useState(3000);
  const [util, setUtil] = useState(2000);
  const [ent, setEnt] = useState(5000);
  const totalExp = housing + food + trans + util + ent;
  const invest = Math.max(0, income - totalExp);
  const savePct = income > 0 ? Math.round((invest / income) * 100) : 0;
  return (
    <>
      <SliderInput
        label="Monthly Income"
        value={income}
        onChange={setIncome}
        min={10000}
        max={500000}
        step={5000}
        prefix="₹"
      />
      <SliderInput
        label="Housing (Rent/EMI)"
        value={housing}
        onChange={setHousing}
        min={0}
        max={100000}
        step={1000}
        prefix="₹"
      />
      <SliderInput
        label="Food & Groceries"
        value={food}
        onChange={setFood}
        min={0}
        max={50000}
        step={500}
        prefix="₹"
      />
      <SliderInput
        label="Transport"
        value={trans}
        onChange={setTrans}
        min={0}
        max={30000}
        step={500}
        prefix="₹"
      />
      <SliderInput
        label="Utilities & Bills"
        value={util}
        onChange={setUtil}
        min={0}
        max={20000}
        step={500}
        prefix="₹"
      />
      <SliderInput
        label="Entertainment & Others"
        value={ent}
        onChange={setEnt}
        min={0}
        max={50000}
        step={500}
        prefix="₹"
      />
      <div className={styles.results}>
        <ResCard label="Total Expenses" value={fmt(totalExp)} color="#ef4444" />
        <ResCard
          label="Available to Invest"
          value={fmt(invest)}
          color="#1D9E75"
        />
        <ResCard
          label="Savings Rate"
          value={savePct + "%"}
          color={savePct >= 20 ? "#1D9E75" : "#f59e0b"}
        />
      </div>
      <Note>
        *Aim for the 50-30-20 rule: 50% needs, 30% wants, 20%
        savings/investment.
      </Note>
    </>
  );
};

const HouseCalc = () => {
  const [price, setPrice] = useState(8000000);
  const [dpPct, setDpPct] = useState(20);
  const [yrs, setYrs] = useState(5);
  const [ret, setRet] = useState(12);
  const [loanRate, setLoanRate] = useState(8.75);
  const [loanYrs, setLoanYrs] = useState(20);
  const [tab, setTab] = useState("save");

  const dp = Math.round((price * dpPct) / 100);
  const loan = price - dp;
  const goalDP = useMemo(() => calcGoalSIP(dp, yrs, ret), [dp, yrs, ret]);
  const goalFull = useMemo(
    () => calcGoalSIP(price, yrs, ret),
    [price, yrs, ret]
  );
  const stepup = useMemo(
    () => calcStepUpGoal(price, yrs, ret),
    [price, yrs, ret]
  );
  const emiR = useMemo(
    () => calcEMI(loan, loanRate, loanYrs),
    [loan, loanRate, loanYrs]
  );

  return (
    <>
      <SubTabBar
        tabs={[
          { id: "save", label: "💰 Save for Down Payment" },
          { id: "emi", label: "📋 Loan EMI Breakdown" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "save" && (
        <>
          <SliderInput
            label="Property Price"
            value={price}
            onChange={setPrice}
            min={1000000}
            max={100000000}
            step={500000}
            prefix="₹"
          />
          <SliderInput
            label="Down Payment %"
            value={dpPct}
            onChange={setDpPct}
            min={5}
            max={50}
            step={1}
            suffix="%"
          />
          <SliderInput
            label="Years to Save"
            value={yrs}
            onChange={setYrs}
            min={1}
            max={20}
            step={1}
            suffix=" yrs"
          />
          <SliderInput
            label="Expected SIP Returns"
            value={ret}
            onChange={setRet}
            min={6}
            max={18}
            step={0.5}
            suffix="%"
          />
          <div className={`${styles.results} ${styles.results2}`}>
            <ResCard label="Down Payment" value={fmt(dp)} color="#1D4ED8" />
            <ResCard label="Loan Amount" value={fmt(loan)} color="#000" />
          </div>
          <InfoBox title="💰 Monthly SIP → Down Payment">
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(goalDP.sip) + "/mo"}
                color="#1D9E75"
              />
              <ResCard
                label="Lumpsum Today"
                value={fmt(goalDP.lump)}
                color="#000"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="🏠 Monthly SIP → Full House (No Loan)"
            titleColor="#1D4ED8"
            bgColor="#EBF3FF"
          >
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(goalFull.sip) + "/mo"}
                color="#1D4ED8"
              />
              <ResCard
                label="Lumpsum Today"
                value={fmt(goalFull.lump)}
                color="#000"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="📈 Step-Up SIP (7% p.a.) → Full House"
            titleColor="#166534"
            bgColor="#F0FDF4"
          >
            <p
              style={{
                fontSize: "11px",
                color: "#166534",
                marginBottom: "8px",
                opacity: 0.8,
              }}
            >
              Start smaller, step up 7% each year — same corpus, lower starting
              SIP
            </p>
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Starting SIP"
                value={fmt(stepup.start) + "/mo"}
                color="#166534"
              />
              <ResCard
                label="SIP in Final Year"
                value={fmt(stepup.final) + "/mo"}
                color="#000"
              />
            </div>
          </InfoBox>
          <Note>
            *Down payment is typically 20%. Stamp duty + registration (4–8%) is
            extra.
          </Note>
        </>
      )}
      {tab === "emi" && (
        <>
          <SliderInput
            label="Home Loan Amount"
            value={loan}
            onChange={() => {}}
            min={500000}
            max={100000000}
            step={500000}
            prefix="₹"
          />
          <SliderInput
            label="Annual Interest Rate"
            value={loanRate}
            onChange={setLoanRate}
            min={6}
            max={15}
            step={0.05}
            suffix="%"
          />
          <SliderInput
            label="Loan Tenure"
            value={loanYrs}
            onChange={setLoanYrs}
            min={5}
            max={30}
            step={1}
            suffix=" yrs"
          />
          <div className={styles.results}>
            <ResCard
              label="Monthly EMI"
              value={fmt(emiR.emi)}
              color="#1D9E75"
            />
            <ResCard
              label="Total Interest"
              value={fmt(emiR.interest)}
              color="#ef4444"
            />
            <ResCard
              label="Total Payment"
              value={fmt(emiR.total)}
              color="#000"
            />
          </div>
          <ProgressBar
            a={loan}
            b={emiR.interest}
            aColor="#1D9E75"
            bColor="#ef4444"
            aLabel="Principal"
            bLabel="Interest"
          />
        </>
      )}
    </>
  );
};

const CarCalc = () => {
  const [price, setPrice] = useState(1200000);
  const [dpPct, setDpPct] = useState(20);
  const [yrs, setYrs] = useState(2);
  const [ret, setRet] = useState(12);
  const [loanRate, setLoanRate] = useState(9.5);
  const [loanYrs, setLoanYrs] = useState(5);
  const [tab, setTab] = useState("save");

  const dp = Math.round((price * dpPct) / 100);
  const loan = price - dp;
  const goalDP = useMemo(() => calcGoalSIP(dp, yrs, ret), [dp, yrs, ret]);
  const goalFull = useMemo(
    () => calcGoalSIP(price, yrs, ret),
    [price, yrs, ret]
  );
  const stepup = useMemo(
    () => calcStepUpGoal(price, yrs, ret),
    [price, yrs, ret]
  );
  const emiR = useMemo(
    () => calcEMI(loan, loanRate, loanYrs),
    [loan, loanRate, loanYrs]
  );

  return (
    <>
      <SubTabBar
        tabs={[
          { id: "save", label: "💰 Save for Down Payment" },
          { id: "emi", label: "📋 Loan EMI Breakdown" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "save" && (
        <>
          <SliderInput
            label="Car Price"
            value={price}
            onChange={setPrice}
            min={300000}
            max={10000000}
            step={50000}
            prefix="₹"
          />
          <SliderInput
            label="Down Payment %"
            value={dpPct}
            onChange={setDpPct}
            min={10}
            max={60}
            step={5}
            suffix="%"
          />
          <SliderInput
            label="Years to Save"
            value={yrs}
            onChange={setYrs}
            min={1}
            max={10}
            step={1}
            suffix=" yrs"
          />
          <SliderInput
            label="Expected SIP Returns"
            value={ret}
            onChange={setRet}
            min={6}
            max={18}
            step={0.5}
            suffix="%"
          />
          <div className={`${styles.results} ${styles.results2}`}>
            <ResCard label="Down Payment" value={fmt(dp)} color="#15803D" />
            <ResCard label="Loan Amount" value={fmt(loan)} color="#000" />
          </div>
          <InfoBox title="💰 Monthly SIP → Down Payment">
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(goalDP.sip) + "/mo"}
                color="#1D9E75"
              />
              <ResCard
                label="Lumpsum Today"
                value={fmt(goalDP.lump)}
                color="#000"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="🚗 Monthly SIP → Full Car (No Loan)"
            titleColor="#1D4ED8"
            bgColor="#EBF3FF"
          >
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(goalFull.sip) + "/mo"}
                color="#1D4ED8"
              />
              <ResCard
                label="Lumpsum Today"
                value={fmt(goalFull.lump)}
                color="#000"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="📈 Step-Up SIP (7% p.a.) → Full Car"
            titleColor="#166534"
            bgColor="#F0FDF4"
          >
            <p
              style={{
                fontSize: "11px",
                color: "#166534",
                marginBottom: "8px",
                opacity: 0.8,
              }}
            >
              Start smaller, step up 7% each year
            </p>
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Starting SIP"
                value={fmt(stepup.start) + "/mo"}
                color="#166534"
              />
              <ResCard
                label="SIP in Final Year"
                value={fmt(stepup.final) + "/mo"}
                color="#000"
              />
            </div>
          </InfoBox>
          <Note>
            *Banks typically finance 80–90% of on-road price. Higher down
            payment = lower EMI.
          </Note>
        </>
      )}
      {tab === "emi" && (
        <>
          <SliderInput
            label="Car Loan Amount"
            value={loan}
            onChange={() => {}}
            min={100000}
            max={10000000}
            step={50000}
            prefix="₹"
          />
          <SliderInput
            label="Annual Interest Rate"
            value={loanRate}
            onChange={setLoanRate}
            min={7}
            max={18}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Loan Tenure"
            value={loanYrs}
            onChange={setLoanYrs}
            min={1}
            max={7}
            step={1}
            suffix=" yrs"
          />
          <div className={styles.results}>
            <ResCard
              label="Monthly EMI"
              value={fmt(emiR.emi)}
              color="#1D9E75"
            />
            <ResCard
              label="Total Interest"
              value={fmt(emiR.interest)}
              color="#ef4444"
            />
            <ResCard
              label="Total Payment"
              value={fmt(emiR.total)}
              color="#000"
            />
          </div>
          <ProgressBar
            a={loan}
            b={emiR.interest}
            aColor="#1D9E75"
            bColor="#ef4444"
            aLabel="Principal"
            bLabel="Interest"
          />
        </>
      )}
    </>
  );
};

const BikeCalc = () => {
  const [price, setPrice] = useState(150000);
  const [dpPct, setDpPct] = useState(25);
  const [months, setMonths] = useState(12);
  const [ret, setRet] = useState(10);
  const [loanRate, setLoanRate] = useState(12);
  const [loanYrs, setLoanYrs] = useState(2);
  const [tab, setTab] = useState("save");

  const dp = Math.round((price * dpPct) / 100);
  const loan = price - dp;
  const mr = ret / 100 / 12;
  const dpSIP =
    months <= 0
      ? dp
      : mr === 0
      ? dp / months
      : (dp * mr) / (Math.pow(1 + mr, months) - 1);
  const fullSIP =
    months <= 0
      ? price
      : mr === 0
      ? price / months
      : (price * mr) / (Math.pow(1 + mr, months) - 1);
  const fullLump = months <= 0 ? price : price / Math.pow(1 + mr, months);
  const yrs = months / 12;
  const stepup = useMemo(
    () => calcStepUpGoal(price, yrs, ret),
    [price, yrs, ret]
  );
  const emiR = useMemo(
    () => calcEMI(loan, loanRate, loanYrs),
    [loan, loanRate, loanYrs]
  );

  return (
    <>
      <SubTabBar
        tabs={[
          { id: "save", label: "💰 Save for Down Payment" },
          { id: "emi", label: "📋 Loan EMI Breakdown" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "save" && (
        <>
          <SliderInput
            label="Bike Price"
            value={price}
            onChange={setPrice}
            min={40000}
            max={2000000}
            step={10000}
            prefix="₹"
          />
          <SliderInput
            label="Down Payment %"
            value={dpPct}
            onChange={setDpPct}
            min={10}
            max={70}
            step={5}
            suffix="%"
          />
          <SliderInput
            label="Months to Save"
            value={months}
            onChange={setMonths}
            min={1}
            max={36}
            step={1}
            suffix=" mo"
          />
          <SliderInput
            label="Expected SIP Returns"
            value={ret}
            onChange={setRet}
            min={6}
            max={15}
            step={0.5}
            suffix="%"
          />
          <div className={`${styles.results} ${styles.results2}`}>
            <ResCard label="Down Payment" value={fmt(dp)} color="#C2410C" />
            <ResCard label="Loan Amount" value={fmt(loan)} color="#000" />
          </div>
          <InfoBox title="💰 Monthly SIP → Down Payment">
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(dpSIP) + "/mo"}
                color="#1D9E75"
              />
              <ResCard
                label="Simple Monthly Save"
                value={fmt(dp / months) + "/mo"}
                color="#1D9E75"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="🏍️ Monthly SIP → Full Bike (No Loan)"
            titleColor="#1D4ED8"
            bgColor="#EBF3FF"
          >
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Monthly SIP"
                value={fmt(fullSIP) + "/mo"}
                color="#1D4ED8"
              />
              <ResCard
                label="Lumpsum Today"
                value={fmt(fullLump)}
                color="#1D9E75"
              />
            </div>
          </InfoBox>
          <InfoBox
            title="📈 Step-Up SIP (7% p.a.) → Full Bike"
            titleColor="#166534"
            bgColor="#F0FDF4"
          >
            <div className={`${styles.results} ${styles.results2}`}>
              <ResCard
                label="Starting SIP"
                value={fmt(stepup.start) + "/mo"}
                color="#166534"
              />
              <ResCard
                label="SIP in Final Year"
                value={fmt(stepup.final) + "/mo"}
                color="#1D9E75"
              />
            </div>
          </InfoBox>
        </>
      )}
      {tab === "emi" && (
        <>
          <SliderInput
            label="Two-Wheeler Loan"
            value={loan}
            onChange={() => {}}
            min={20000}
            max={2000000}
            step={5000}
            prefix="₹"
          />
          <SliderInput
            label="Annual Interest Rate"
            value={loanRate}
            onChange={setLoanRate}
            min={8}
            max={22}
            step={0.25}
            suffix="%"
          />
          <SliderInput
            label="Loan Tenure"
            value={loanYrs}
            onChange={setLoanYrs}
            min={1}
            max={5}
            step={1}
            suffix=" yrs"
          />
          <div className={styles.results}>
            <ResCard
              label="Monthly EMI"
              value={fmt(emiR.emi)}
              color="#1D9E75"
            />
            <ResCard
              label="Total Interest"
              value={fmt(emiR.interest)}
              color="#ef4444"
            />
            <ResCard
              label="Total Payment"
              value={fmt(emiR.total)}
              color="#1D9E75"
            />
          </div>
          <ProgressBar
            a={loan}
            b={emiR.interest}
            aColor="#1D9E75"
            bColor="#ef4444"
            aLabel="Principal"
            bLabel="Interest"
          />
        </>
      )}
    </>
  );
};

const INFLATION_CONFIGS = {
  edu: {
    label: "Education",
    costLabel: "Current Cost of Education Today",
    infLabel: "Education Inflation Rate",
    defCost: 500000,
    defInf: 10,
  },
  wed: {
    label: "Marriage",
    costLabel: "Current Wedding Budget (Today's Cost)",
    infLabel: "Wedding Inflation Rate",
    defCost: 1500000,
    defInf: 10,
  },
  med: {
    label: "Medical",
    costLabel: "Current Annual Medical Expense",
    infLabel: "Medical Inflation Rate",
    defCost: 50000,
    defInf: 14,
  },
};
const InflationCalc = () => {
  const [sub, setSub] = useState("edu");
  const [cost, setCost] = useState(500000);
  const [yrs, setYrs] = useState(10);
  const [inf, setInf] = useState(10);
  const [ret, setRet] = useState(12);
  const cfg = INFLATION_CONFIGS[sub];
  const futureCost = Math.round(cost * Math.pow(1 + inf / 100, yrs));
  const goal = useMemo(
    () => calcGoalSIP(futureCost, yrs, ret),
    [futureCost, yrs, ret]
  );
  return (
    <>
      <SubTabBar
        tabs={[
          { id: "edu", label: "🎓 Education" },
          { id: "wed", label: "💍 Marriage" },
          { id: "med", label: "🏥 Medical" },
        ]}
        active={sub}
        onChange={(id) => {
          setSub(id);
          setCost(INFLATION_CONFIGS[id].defCost);
          setInf(INFLATION_CONFIGS[id].defInf);
        }}
      />
      <SliderInput
        label={cfg.costLabel}
        value={cost}
        onChange={setCost}
        min={10000}
        max={10000000}
        step={10000}
        prefix="₹"
      />
      <SliderInput
        label="Years Until Goal"
        value={yrs}
        onChange={setYrs}
        min={1}
        max={25}
        step={1}
        suffix=" yrs"
      />
      <SliderInput
        label={cfg.infLabel}
        value={inf}
        onChange={setInf}
        min={4}
        max={20}
        step={0.5}
        suffix="%"
      />
      <SliderInput
        label="Expected Investment Returns"
        value={ret}
        onChange={setRet}
        min={6}
        max={18}
        step={0.5}
        suffix="%"
      />
      <div className={styles.results}>
        <ResCard label="Future Cost" value={fmt(futureCost)} color="#DC2626" />
        <ResCard
          label="Monthly SIP Required"
          value={fmt(goal.sip) + "/mo"}
          color="#1D9E75"
        />
        <ResCard label="Lumpsum Today" value={fmt(goal.lump)} color="#1D9E75" />
      </div>
      <Note>
        *{cfg.label} inflation in India is significantly higher than general
        CPI. Plan early to avoid shortfall.
      </Note>
    </>
  );
};

const ALLOC_PROFILES = {
  // ── WEALTH CREATION ──
  "wealth-conservative": {
    name: "Balanced Growth Portfolio",
    tag: "Low–Med Risk",
    tagColor: "#854D0E",
    tagBg: "#FEF9C3",
    segments: [
      { label: "Large Cap", pct: 30, color: "#3B82F6" },
      { label: "Hybrid/BAF", pct: 30, color: "#8B5CF6" },
      { label: "Short Debt", pct: 25, color: "#10B981" },
      { label: "Gold", pct: 15, color: "#F59E0B" },
    ],
    why: "Capital protection with steady inflation-beating growth via large cap and hybrid funds. Debt adds stability and gold hedges against volatility.",
  },
  "wealth-moderate": {
    name: "Diversified Equity Portfolio",
    tag: "Moderate Risk",
    tagColor: "#1D4ED8",
    tagBg: "#DBEAFE",
    segments: [
      { label: "Large Cap", pct: 35, color: "#3B82F6" },
      { label: "Flexi Cap", pct: 25, color: "#6366F1" },
      { label: "Mid Cap", pct: 20, color: "#EC4899" },
      { label: "Hybrid", pct: 12, color: "#8B5CF6" },
      { label: "Gold", pct: 8, color: "#F59E0B" },
    ],
    why: "Balanced growth: large cap stability + mid cap alpha. Flexi cap adapts to market cycles. A small gold allocation stabilises during equity drawdowns.",
  },
  "wealth-aggressive": {
    name: "High Growth Equity Portfolio",
    tag: "High Risk",
    tagColor: "#991B1B",
    tagBg: "#FEE2E2",
    segments: [
      { label: "Lg & Mid Cap", pct: 25, color: "#3B82F6" },
      { label: "Mid Cap", pct: 25, color: "#EC4899" },
      { label: "Small Cap", pct: 20, color: "#EF4444" },
      { label: "Flexi Cap", pct: 20, color: "#6366F1" },
      { label: "Thematic", pct: 10, color: "#F97316" },
    ],
    why: "Maximum long-term growth across market caps. Mid/small cap deliver superior alpha over 10+ year horizons. Thematic adds focused sector exposure.",
  },

  // ── RETIREMENT ──
  "retire-conservative": {
    name: "Capital Preservation Portfolio",
    tag: "Low Risk",
    tagColor: "#166534",
    tagBg: "#DCFCE7",
    segments: [
      { label: "Hybrid/BAF", pct: 35, color: "#8B5CF6" },
      { label: "Short Debt", pct: 35, color: "#10B981" },
      { label: "Large Cap", pct: 20, color: "#3B82F6" },
      { label: "Gold", pct: 10, color: "#F59E0B" },
    ],
    why: "Safety-first retirement planning. Hybrid and debt form the stable core; equity adds inflation-beating growth; gold protects purchasing power.",
  },
  "retire-moderate": {
    name: "Steady Retirement Builder",
    tag: "Moderate Risk",
    tagColor: "#1D4ED8",
    tagBg: "#DBEAFE",
    segments: [
      { label: "Large Cap", pct: 30, color: "#3B82F6" },
      { label: "Hybrid/BAF", pct: 30, color: "#8B5CF6" },
      { label: "Mid Cap", pct: 15, color: "#EC4899" },
      { label: "Debt", pct: 15, color: "#10B981" },
      { label: "Gold", pct: 10, color: "#F59E0B" },
    ],
    why: "Targets 10–12% CAGR with managed volatility. Hybrid and large cap anchor the portfolio. De-risk gradually as retirement nears.",
  },
  "retire-aggressive": {
    name: "Aggressive Retirement Portfolio",
    tag: "High Risk",
    tagColor: "#991B1B",
    tagBg: "#FEE2E2",
    segments: [
      { label: "Index", pct: 30, color: "#3B82F6" },
      { label: "Flexi Cap", pct: 25, color: "#6366F1" },
      { label: "Mid Cap", pct: 25, color: "#EC4899" },
      { label: "Small Cap", pct: 15, color: "#EF4444" },
      { label: "Gold", pct: 5, color: "#F59E0B" },
    ],
    why: "Long-horizon investors can harness multi-cap compounding. Index funds provide low-cost market returns. De-risk 5–7 years before retirement.",
  },

  // ── CHILD EDUCATION ──
  "child-conservative": {
    name: "Safe Education Corpus",
    tag: "Low–Med Risk",
    tagColor: "#854D0E",
    tagBg: "#FEF9C3",
    segments: [
      { label: "Hybrid/BAF", pct: 40, color: "#8B5CF6" },
      { label: "Large Cap", pct: 30, color: "#3B82F6" },
      { label: "Short Debt", pct: 20, color: "#10B981" },
      { label: "Gold", pct: 10, color: "#F59E0B" },
    ],
    why: "A child's education corpus needs capital safety as the goal approaches. Hybrid and debt protect accumulated gains while equity drives early-stage growth.",
  },
  "child-moderate": {
    name: "Education Growth Portfolio",
    tag: "Moderate Risk",
    tagColor: "#1D4ED8",
    tagBg: "#DBEAFE",
    segments: [
      { label: "Large Cap/Index", pct: 35, color: "#3B82F6" },
      { label: "Flexi Cap", pct: 25, color: "#6366F1" },
      { label: "Mid Cap", pct: 20, color: "#EC4899" },
      { label: "Hybrid", pct: 15, color: "#8B5CF6" },
      { label: "Gold", pct: 5, color: "#F59E0B" },
    ],
    why: "Beats 10–12% education inflation. Flexi and mid cap drive alpha; hybrid cushions short-term shocks. Shift to debt 3 years before education starts.",
  },
  "child-aggressive": {
    name: "High-Alpha Education Fund",
    tag: "High Risk",
    tagColor: "#991B1B",
    tagBg: "#FEE2E2",
    segments: [
      { label: "Lg & Mid Cap", pct: 30, color: "#3B82F6" },
      { label: "Mid Cap", pct: 25, color: "#EC4899" },
      { label: "Small Cap", pct: 20, color: "#EF4444" },
      { label: "Flexi Cap", pct: 20, color: "#6366F1" },
      { label: "Gold", pct: 5, color: "#F59E0B" },
    ],
    why: "With 10+ years to goal, aggressive allocation maximises corpus size. Mid/small cap historically deliver 3–5% alpha over large cap long-term. De-risk 3 years before education.",
  },

  // ── TAX SAVING ──
  "tax-conservative": {
    name: "Conservative ELSS Portfolio",
    tag: "Moderate Risk",
    tagColor: "#854D0E",
    tagBg: "#FEF9C3",
    segments: [
      { label: "ELSS (Large Cap Bias)", pct: 60, color: "#F59E0B" },
      { label: "Large Cap", pct: 25, color: "#3B82F6" },
      { label: "Hybrid", pct: 15, color: "#8B5CF6" },
    ],
    why: "ELSS saves up to ₹46,800 in tax with only a 3-year lock-in — the shortest 80C option. Large-cap biased ELSS funds lower volatility while delivering equity returns.",
  },
  "tax-moderate": {
    name: "ELSS Wealth Builder",
    tag: "Moderate Risk",
    tagColor: "#1D4ED8",
    tagBg: "#DBEAFE",
    segments: [
      { label: "ELSS (Diversified)", pct: 60, color: "#F59E0B" },
      { label: "Flexi Cap", pct: 25, color: "#6366F1" },
      { label: "Mid Cap", pct: 15, color: "#EC4899" },
    ],
    why: "Save ₹46,800 in tax (30% slab) + earn equity returns. ₹12,500/mo SIP maximises 80C benefit. Diversified ELSS + flexi + mid cap targets 13–15% CAGR.",
  },
  "tax-aggressive": {
    name: "ELSS High Growth Portfolio",
    tag: "High Risk",
    tagColor: "#991B1B",
    tagBg: "#FEE2E2",
    segments: [
      { label: "ELSS (Multi Cap)", pct: 50, color: "#F59E0B" },
      { label: "Mid Cap", pct: 25, color: "#EC4899" },
      { label: "Small Cap", pct: 15, color: "#EF4444" },
      { label: "Flexi Cap", pct: 10, color: "#6366F1" },
    ],
    why: "Multi-cap biased ELSS funds maximise the 80C + return combination. After the 3-year lock-in, multi-market exposure drives strong compounding.",
  },

  // ── PASSIVE INCOME ──
  "income-conservative": {
    name: "Income-First Portfolio",
    tag: "Low Risk",
    tagColor: "#166534",
    tagBg: "#DCFCE7",
    segments: [
      { label: "Hybrid/BAF", pct: 40, color: "#8B5CF6" },
      { label: "Short Debt", pct: 35, color: "#10B981" },
      { label: "Large Cap", pct: 15, color: "#3B82F6" },
      { label: "Gold", pct: 10, color: "#F59E0B" },
    ],
    why: "SWP from balanced and debt hybrid funds provides monthly income with tax efficiency. Hybrid + debt form the payout engine while large cap preserves real value.",
  },
  "income-moderate": {
    name: "SWP Growth Portfolio",
    tag: "Moderate Risk",
    tagColor: "#1D4ED8",
    tagBg: "#DBEAFE",
    segments: [
      { label: "Large Cap/Index", pct: 35, color: "#3B82F6" },
      { label: "Hybrid", pct: 30, color: "#8B5CF6" },
      { label: "Debt", pct: 25, color: "#10B981" },
      { label: "Gold", pct: 10, color: "#F59E0B" },
    ],
    why: "Build corpus via equity, then use SWP at ~6% withdrawal rate for tax-efficient passive income. Equity grows the corpus; debt cushions drawdowns.",
  },
  "income-aggressive": {
    name: "Equity SWP Portfolio",
    tag: "Moderate–High Risk",
    tagColor: "#7C3AED",
    tagBg: "#EDE9FE",
    segments: [
      { label: "Large Cap/Index", pct: 40, color: "#3B82F6" },
      { label: "Flexi Cap", pct: 25, color: "#6366F1" },
      { label: "Mid Cap", pct: 20, color: "#EC4899" },
      { label: "Hybrid", pct: 15, color: "#8B5CF6" },
    ],
    why: "An aggressive SWP corpus built over 10–15 years generates substantial passive income. Higher equity maximises corpus size. De-risk 3–5 years before starting withdrawals.",
  },
};

// Fund recommendations per category
const FUND_RECS = {
  "Large Cap": ["Mirae Asset Large Cap Fund", "HDFC Top 100 Fund"],
  "Lg & Mid Cap": [
    "Mirae Asset Large & Midcap Fund",
    "Canara Robeco Emerging Equities",
  ],
  "Large Cap/Index": ["UTI Nifty 50 Index Fund", "HDFC Top 100 Fund"],
  Index: ["UTI Nifty 50 Index Fund", "UTI Nifty Next 50 Index Fund"],
  "Mid Cap": ["Axis Midcap Fund", "Kotak Emerging Equity Fund"],
  "Small Cap": ["SBI Small Cap Fund", "Axis Small Cap Fund"],
  "Flexi Cap": ["Parag Parikh Flexi Cap Fund", "Kotak Flexi Cap Fund"],
  Hybrid: ["ICICI Pru Balanced Advantage Fund", "SBI Equity Hybrid Fund"],
  "Hybrid/BAF": [
    "HDFC Balanced Advantage Fund",
    "ICICI Pru Balanced Advantage Fund",
  ],
  "Short Debt": ["HDFC Short Term Debt Fund", "Axis Banking & PSU Debt Fund"],
  Debt: ["HDFC Short Term Debt Fund", "SBI Savings Fund"],
  Gold: ["Nippon India Gold ETF FoF", "HDFC Gold Fund"],
  ELSS: ["Mirae Asset Tax Saver Fund", "Canara Robeco Equity Tax Saver"],
  "ELSS (Large Cap Bias)": [
    "Axis Long Term Equity Fund",
    "Mirae Asset Tax Saver Fund",
  ],
  "ELSS (Diversified)": [
    "Mirae Asset Tax Saver Fund",
    "Canara Robeco Equity Tax Saver",
  ],
  "ELSS (Multi Cap)": ["Quant Tax Plan", "Mirae Asset Tax Saver Fund"],
  Thematic: ["ICICI Pru Technology Fund", "Nippon India Pharma Fund"],
};

const AllocCalc = () => {
  const [goal, setGoal] = useState(null);
  const [risk, setRisk] = useState(null);
  const [age, setAge] = useState(null);
  const [horizon, setHorizon] = useState(null);
  const [generated, setGenerated] = useState(false);

  const allDone = goal && risk && age && horizon;

  // Apply age/horizon safety overrides
  const resolvedRisk = () => {
    if (age === "near") return "conservative";
    if ((age === "senior" || horizon === "short") && risk === "aggressive")
      return "moderate";
    return risk;
  };

  const profile = generated
    ? ALLOC_PROFILES[`${goal}-${resolvedRisk()}`] ||
      ALLOC_PROFILES[`${goal}-moderate`] ||
      ALLOC_PROFILES["wealth-moderate"]
    : null;

  const Chip = ({ val, label, cur, setter }) => (
    <button
      onClick={() => {
        setter(val);
        setGenerated(false);
      }}
      className={`${styles.allocChip} ${
        cur === val ? styles.allocChipActive : ""
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className={styles.allocSection}>
        <div className={styles.allocLabel}>1 · Primary Goal</div>
        <div className={styles.allocChips}>
          {[
            ["wealth", "🌱 Wealth Creation"],
            ["retire", "🏖️ Retirement"],
            ["child", "🎓 Child Education"],
            ["tax", "📋 Tax Saving (ELSS)"],
            ["income", "💰 Passive Income"],
          ].map(([v, l]) => (
            <Chip key={v} val={v} label={l} cur={goal} setter={setGoal} />
          ))}
        </div>
      </div>

      <div className={styles.allocSection}>
        <div className={styles.allocLabel}>2 · Risk Appetite</div>
        <div className={styles.allocChips}>
          {[
            ["conservative", "🛡️ Conservative"],
            ["moderate", "⚖️ Moderate"],
            ["aggressive", "🚀 Aggressive"],
          ].map(([v, l]) => (
            <Chip key={v} val={v} label={l} cur={risk} setter={setRisk} />
          ))}
        </div>
      </div>

      <div className={styles.allocSection}>
        <div className={styles.allocLabel}>3 · Age Group</div>
        <div className={styles.allocChips}>
          {[
            ["young", "Under 30"],
            ["mid", "30–45"],
            ["senior", "45–55"],
            ["near", "55+"],
          ].map(([v, l]) => (
            <Chip key={v} val={v} label={l} cur={age} setter={setAge} />
          ))}
        </div>
      </div>

      <div className={styles.allocSection}>
        <div className={styles.allocLabel}>4 · Investment Time Horizon</div>
        <div className={styles.allocChips}>
          {[
            ["short", "1–3 Years"],
            ["medium", "3–7 Years"],
            ["long", "7–15 Years"],
            ["vlong", "15+ Years"],
          ].map(([v, l]) => (
            <Chip key={v} val={v} label={l} cur={horizon} setter={setHorizon} />
          ))}
        </div>
      </div>

      {allDone && !generated && (
        <button
          onClick={() => setGenerated(true)}
          className={styles.allocGenBtn}
        >
          Generate My Allocation →
        </button>
      )}

      {generated && profile ? (
        <div className={styles.allocResult}>
          {/* Profile header */}
          <div className={styles.allocProfileBar}>
            <div className={styles.allocProfileName}>{profile.name}</div>
            <span
              className={styles.allocTag}
              style={{ color: profile.tagColor, background: profile.tagBg }}
            >
              {profile.tag}
            </span>
          </div>

          {/* Donut + legend */}
          <div className={styles.allocDonutWrap}>
            <DonutChart segments={profile.segments} />
            <div className={styles.allocLegend}>
              {profile.segments.map((s, i) => (
                <div key={i} className={styles.allocLegendItem}>
                  <span
                    className={styles.allocLegendDot}
                    style={{ background: s.color }}
                  />
                  <span className={styles.allocLegendLabel}>{s.label}</span>
                  <span className={styles.allocLegendPct}>{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Fund recommendations */}
          <div className={styles.allocFundsTitle}>Recommended Funds</div>
          <div className={styles.allocFundsGrid}>
            {profile.segments.map((seg, i) => {
              const funds = FUND_RECS[seg.label] || [];
              return funds.map((fund, j) => (
                <div key={`${i}-${j}`} className={styles.allocFundCard}>
                  <div
                    className={styles.allocFundPct}
                    style={{ color: seg.color }}
                  >
                    {seg.pct}%
                  </div>
                  <span
                    className={styles.allocFundCat}
                    style={{ background: seg.color + "22", color: seg.color }}
                  >
                    {seg.label}
                  </span>
                  <div className={styles.allocFundName}>{fund}</div>
                  <div
                    className={styles.allocFundBar}
                    style={{ background: seg.color, width: seg.pct + "%" }}
                  />
                </div>
              ));
            })}
          </div>

          {/* Why */}
          <div className={styles.allocWhy}>💡 {profile.why}</div>
        </div>
      ) : (
        !generated && (
          <div className={styles.allocEmpty}>
            Answer all 4 questions above and click{" "}
            <strong>Generate My Allocation</strong> to see your personalised
            portfolio with fund recommendations.
          </div>
        )
      )}
    </>
  );
};

// ─────────────────────────────────────────────
//  TAB CONFIG
// ─────────────────────────────────────────────
const TABS = [
  { id: "sip", label: "📈 SIP" },
  { id: "lump", label: "💰 Lumpsum" },
  { id: "stepup", label: "🔼 Step-up SIP" },
  { id: "swp", label: "💸 SWP" },
  { id: "emi", label: "🏦 EMI" },
  { id: "retire", label: "🏖️ Retirement" },
  { id: "expense", label: "📊 Expenses" },
  { id: "house", label: "🏠 House" },
  { id: "car", label: "🚗 Car" },
  { id: "bike", label: "🏍️ Bike" },
  { id: "inflation", label: "🔥 Inflation" },
  { id: "alloc", label: "🎯 Allocation" },
];

const CALC_CONFIG = {
  sip: {
    title: "SIP Calculator",
    desc: "Calculate returns on your monthly Systematic Investment Plan.",
    component: SIPCalc,
  },
  lump: {
    title: "Lumpsum Calculator",
    desc: "Calculate growth of a one-time investment over time.",
    component: LumpCalc,
  },
  stepup: {
    title: "Step-up SIP Calculator",
    desc: "Increase your SIP annually and harness the power of compounding.",
    component: StepupCalc,
  },
  swp: {
    title: "SWP Calculator",
    desc: "Withdraw a fixed amount monthly from your invested corpus.",
    component: SWPCalc,
  },
  emi: {
    title: "EMI Calculator",
    desc: "Calculate your monthly EMI for any loan.",
    component: EMICalc,
  },
  retire: {
    title: "Retirement Planner",
    desc: "Find out how much to save monthly to retire comfortably.",
    component: RetireCalc,
  },
  expense: {
    title: "Expense Tracker",
    desc: "Understand your spending and find your investable surplus.",
    component: ExpenseCalc,
  },
  house: {
    title: "House Purchase Planner",
    desc: "Plan your home — down payment savings, full price SIP, and loan EMI.",
    component: HouseCalc,
  },
  car: {
    title: "Car Purchase Planner",
    desc: "Plan your car purchase — down payment, full price SIP, and loan EMI.",
    component: CarCalc,
  },
  bike: {
    title: "Bike Purchase Planner",
    desc: "Plan your two-wheeler — savings target and loan EMI breakdown.",
    component: BikeCalc,
  },
  inflation: {
    title: "Inflation Goal Planner",
    desc: "Beat education, wedding, and medical inflation with targeted SIPs.",
    component: InflationCalc,
  },
  alloc: {
    title: "Asset Allocation Planner",
    desc: "Get a personalised mutual fund allocation based on your goal and risk.",
    component: AllocCalc,
  },
};

// ─────────────────────────────────────────────
//  ROOT EXPORT
// ─────────────────────────────────────────────
export default function Calculator() {
  const [active, setActive] = useState("sip");
  const cfg = CALC_CONFIG[active];
  const Comp = cfg.component;
  const [expenseRatio, setExpenseRatio] = useState(1.0);
  const [ltcgTax, setLtcgTax] = useState(12.5);
  const [amt, setAmt] = useState(5000); // Monthly SIP Amount
  const [rate, setRate] = useState(12); // Expected Annual Returns
  const [yrs, setYrs] = useState(10);
  // Calculate SIP with Expense Ratio and Taxes
  const results = useMemo(() => {
    const grossRate = rate - expenseRatio; // Net rate after Expense Ratio
    const monthlyRate = grossRate / 100 / 12;
    const n = yrs * 12;

    // Future Value Calculation
    const fv =
      amt *
      (((Math.pow(1 + monthlyRate, n) - 1) / monthlyRate) * (1 + monthlyRate));
    const invested = amt * n;
    const returns = fv - invested;

    // Apply Taxes
    const taxableReturns = returns > 0 ? returns : 0;
    const ltcg = (ltcgTax / 100) * taxableReturns;

    return {
      fv: Math.round(fv - ltcg), // Final Value after Taxes
      invested: Math.round(invested),
      returns: Math.round(returns - ltcg), // Returns after Taxes
    };
  }, [amt, rate, yrs, expenseRatio, ltcgTax]);

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Financial Calculators</h2>
        <p className={styles.sectionSub}>
          Plan your investments, EMIs, retirement, goals and more — all in one
          place.
        </p>
      </div>
      {/* Global Tax & Expense Ratio Banner */}
      <div className={styles.globalBanner}>
        <div className={styles.globalBannerContent}>
          <div className={styles.globalBannerLabels}>
            <div className={styles.globalBannerTitle}>
              💼 Fund Costs & Tax Settings
            </div>
            <div className={styles.globalBannerDescription}>
              These settings apply across all calculators. Adjust to see real
              post-fee, post-tax returns.
            </div>
          </div>

          <div className={styles.globalBannerInputs}>
            {/* Expense Ratio */}
            <TaxInputBox
              title="💼 Expense Ratio"
              id="global-er"
              value={expenseRatio}
              min={0}
              max={3}
              step={0.05}
              unit="%/yr"
              buttons={[
                { label: "Direct", value: 0.1 },
                { label: "Regular", value: 1.0 },
                { label: "2.5%", value: 2.5 },
              ]}
              onInput={setExpenseRatio}
              onButtonClick={setExpenseRatio}
              borderColor="#fcd34d"
              bgColor="#fffbeb"
              textColor="#92400e"
            />
            {/* LTCG Tax */}
            <TaxInputBox
              title="🏆 LTCG Tax"
              subtitle="Held > 1 year · ₹1.25L exempt"
              id="global-ltcg"
              value={ltcgTax}
              min={0}
              max={30}
              step={0.5}
              unit="%"
              buttons={[
                { label: "Old: 10%", value: 10 },
                { label: "New: 12.5%", value: 12.5 },
              ]}
              onInput={setLtcgTax}
              onButtonClick={setLtcgTax}
              borderColor="#86efac"
              bgColor="#f0fdf4"
              textColor="#166534"
            />
          </div>
          {/* Info Row */}
          <div className={styles.infoRow}>
            <div className={styles.infoText}>
              <strong>STCG:</strong> Equity gains if sold within 12 months —
              taxed at flat 20% (Budget 2024)
            </div>
            <div className={styles.infoText}>
              <strong>LTCG:</strong> Equity gains above ₹1.25L/yr if held 12+
              months — taxed at 12.5% (Budget 2024)
            </div>
            <div className={styles.infoText}>
              <strong>Expense Ratio:</strong> Deducted from gross returns. FD vs
              MF and Step-Up comparisons use these values.
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable tab bar */}
      <div className={styles.calcNavScroll}>
        <div className={styles.calcNav}>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`${styles.calcNavBtn} ${
                active === t.id ? styles.active : ""
              }`}
              onClick={() => setActive(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calculator card */}
      <div className={styles.calcPanel}>
        <div className={styles.calcCard}>
          <h3 className={styles.calcTitle}>{cfg.title}</h3>
          <p className={styles.calcDesc}>{cfg.desc}</p>
          <Comp key={active} expenseRatio={expenseRatio} ltcgTax={ltcgTax} />
        </div>
      </div>
    </section>
  );
}
