"use client";

import { useState } from "react";
import styles from "./Calculator.module.css";

export default function Calculator() {
  const [activeTab, setActiveTab] = useState("sip");
  const [sipAmount, setSipAmount] = useState(5000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  const [lumpAmount, setLumpAmount] = useState(100000);
  const [lumpRate, setLumpRate] = useState(12);
  const [lumpYears, setLumpYears] = useState(10);

  const [emiAmount, setEmiAmount] = useState(1000000);
  const [emiRate, setEmiRate] = useState(8.5);
  const [emiYears, setEmiYears] = useState(10);

  const [stepupAmount, setStepupAmount] = useState(5000);
  const [stepupStep, setStepupStep] = useState(10);
  const [stepupRate, setStepupRate] = useState(12);
  const [stepupYears, setStepupYears] = useState(10);

  const [swpAmount, setSwpAmount] = useState(1000000);
  const [swpWithdrawal, setSwpWithdrawal] = useState(10000);
  const [swpRate, setSwpRate] = useState(8);
  const [swpYears, setSwpYears] = useState(10);

  const [retireAge, setRetireAge] = useState(30);
  const [retireRetAge, setRetireRetAge] = useState(60);
  const [retireExpense, setRetireExpense] = useState(30000);
  const [retireInflation, setRetireInflation] = useState(6);
  const [retireRate, setRetireRate] = useState(12);

  const [exIncome, setExIncome] = useState(50000);
  const [exHousing, setExHousing] = useState(10000);
  const [exFood, setExFood] = useState(8000);
  const [exTransport, setExTransport] = useState(3000);
  const [exUtilities, setExUtilities] = useState(2000);
  const [exEntertainment, setExEntertainment] = useState(5000);

  // Step-up SIP Calculation
  const calculateStepup = () => {
    const monthlyRate = stepupRate / 100 / 12;
    let fv = 0;
    let totalInvested = 0;
    let currentSip = stepupAmount;

    for (let year = 0; year < stepupYears; year++) {
      for (let month = 0; month < 12; month++) {
        fv = fv * (1 + monthlyRate) + currentSip;
        totalInvested += currentSip;
      }
      currentSip = currentSip * (1 + stepupStep / 100);
    }

    return {
      fv: Math.round(fv),
      invested: Math.round(totalInvested),
      returns: Math.round(fv - totalInvested),
      finalSip: Math.round(currentSip),
    };
  };
  // SWP Calculation
  const calculateSWP = () => {
    const monthlyRate = swpRate / 100 / 12;
    let corpus = swpAmount;
    let totalWithdrawn = 0;
    const months = swpYears * 12;

    for (let i = 0; i < months; i++) {
      corpus = corpus * (1 + monthlyRate) - swpWithdrawal;
      totalWithdrawn += swpWithdrawal;
      if (corpus <= 0) break;
    }

    return {
      totalWithdrawn: Math.round(totalWithdrawn),
      remainingCorpus: Math.max(0, Math.round(corpus)),
      status: corpus > 0 ? "Active" : "Depleted",
    };
  };

  // Retirement Planning Calculation
  const calculateRetire = () => {
    const yearsToRetire = retireRetAge - retireAge;
    const futureExpense =
      retireExpense * Math.pow(1 + retireInflation / 100, yearsToRetire);
    const lifeExpectancy = 85;
    const yearsInRetirement = lifeExpectancy - retireRetAge;
    const monthlyRate = retireRate / 100 / 12;
    const months = yearsInRetirement * 12;

    const corpusNeeded =
      futureExpense *
      ((Math.pow(1 + monthlyRate, months) - 1) /
        monthlyRate /
        (1 + monthlyRate));

    const monthlyRate2 = retireRate / 100 / 12;
    const months2 = yearsToRetire * 12;
    const sipRequired =
      corpusNeeded /
      (((Math.pow(1 + monthlyRate2, months2) - 1) / monthlyRate2) *
        (1 + monthlyRate2));

    return {
      corpusNeeded: Math.round(corpusNeeded),
      sipRequired: Math.round(sipRequired),
    };
  };

  // Expense Tracker Calculation
  const calculateExpense = () => {
    const totalExpenses =
      exHousing + exFood + exTransport + exUtilities + exEntertainment;
    const availableToInvest = exIncome - totalExpenses;

    return {
      totalExpenses: Math.round(totalExpenses),
      availableToInvest: Math.max(0, Math.round(availableToInvest)),
    };
  };
  // SIP Calculation
  const calculateSIP = () => {
    const monthlyRate = sipRate / 100 / 12;
    const months = sipYears * 12;
    const fv =
      sipAmount *
      (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
        (1 + monthlyRate));
    const invested = sipAmount * months;
    return {
      fv: Math.round(fv),
      invested: Math.round(invested),
      returns: Math.round(fv - invested),
    };
  };

  // Lumpsum Calculation
  const calculateLump = () => {
    const fv = lumpAmount * Math.pow(1 + lumpRate / 100, lumpYears);
    const returns = fv - lumpAmount;
    return {
      fv: Math.round(fv),
      invested: lumpAmount,
      returns: Math.round(returns),
    };
  };

  // EMI Calculation
  const calculateEMI = () => {
    const principal = emiAmount;
    const monthlyRate = emiRate / 100 / 12;
    const months = emiYears * 12;
    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;
    return {
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalPayment: Math.round(totalPayment),
    };
  };

  const sip = calculateSIP();
  const lump = calculateLump();
  const emi = calculateEMI();
  const stepup = calculateStepup();
  const swp = calculateSWP();
  const retire = calculateRetire();
  const expense = calculateExpense();
  return (
    <section style={{ marginTop: "3rem" }}>
      <h2 className={styles.sectionTitle}>Wealth Calculators</h2>
      <p className={styles.sectionSub}>
        Plan your investments, EMIs, retirement, and more — all in one place.
      </p>

      <div className={styles.calcNav}>
        {["sip", "lump", "stepup", "swp", "emi", "retire", "expense"].map(
          (tab) => (
            <button
              key={tab}
              className={`${styles.calcNavBtn} ${
                activeTab === tab ? styles.active : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "sip" && "SIP"}
              {tab === "lump" && "Lumpsum"}
              {tab === "stepup" && "Step-up SIP"}
              {tab === "swp" && "SWP"}
              {tab === "emi" && "EMI"}
              {tab === "retire" && "Retirement"}
              {tab === "expense" && "Expenses"}
            </button>
          )
        )}
      </div>

      {/* SIP Calculator */}
      {activeTab === "sip" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>SIP Calculator</h3>
            <p className={styles.calcDesc}>
              Calculate returns on your monthly Systematic Investment Plan.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Monthly Investment</span>
                <span className={styles.sliderVal}>
                  ₹{sipAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="500"
                max="100000"
                step="500"
                value={sipAmount}
                onChange={(e) => setSipAmount(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Annual Returns</span>
                <span className={styles.sliderVal}>{sipRate}%</span>
              </div>
              <input
                type="range"
                min="6"
                max="20"
                step="0.5"
                value={sipRate}
                onChange={(e) => setSipRate(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Time Period</span>
                <span className={styles.sliderVal}>{sipYears} yrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="1"
                value={sipYears}
                onChange={(e) => setSipYears(Number(e.target.value))}
              />
            </div>

            <div className={styles.results}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Invested</div>
                <div className={styles.resValue}>
                  ₹{sip.invested.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Returns</div>
                <div className={styles.resValue}>
                  ₹{sip.returns.toLocaleString()}
                </div>
              </div>
              <div className={`${styles.resCard}`}>
                <div className={styles.resLabel}>Total Value</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{sip.fv.toLocaleString()}
                </div>
              </div>
            </div>

            <div className={styles.note}>
              *Estimated returns. Actual returns may vary. Subject to market
              risks.
            </div>
          </div>
        </div>
      )}

      {/* Lumpsum Calculator */}
      {activeTab === "lump" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>Lumpsum Calculator</h3>
            <p className={styles.calcDesc}>
              Calculate growth of a one-time investment over time.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Investment Amount</span>
                <span className={styles.sliderVal}>
                  ₹{lumpAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="5000"
                max="5000000"
                step="5000"
                value={lumpAmount}
                onChange={(e) => setLumpAmount(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Annual Returns</span>
                <span className={styles.sliderVal}>{lumpRate}%</span>
              </div>
              <input
                type="range"
                min="6"
                max="20"
                step="0.5"
                value={lumpRate}
                onChange={(e) => setLumpRate(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Time Period</span>
                <span className={styles.sliderVal}>{lumpYears} yrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="1"
                value={lumpYears}
                onChange={(e) => setLumpYears(Number(e.target.value))}
              />
            </div>

            <div className={styles.results}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Invested</div>
                <div className={styles.resValue}>
                  ₹{lump.invested.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Returns</div>
                <div className={styles.resValue}>
                  ₹{lump.returns.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Value</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{lump.fv.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMI Calculator */}
      {activeTab === "emi" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>EMI Calculator</h3>
            <p className={styles.calcDesc}>
              Calculate your monthly EMI for home, car, or personal loans.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Loan Amount</span>
                <span className={styles.sliderVal}>
                  ₹{emiAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="50000"
                max="10000000"
                step="50000"
                value={emiAmount}
                onChange={(e) => setEmiAmount(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Annual Interest Rate</span>
                <span className={styles.sliderVal}>{emiRate}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="20"
                step="0.1"
                value={emiRate}
                onChange={(e) => setEmiRate(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Loan Tenure</span>
                <span className={styles.sliderVal}>{emiYears} yrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={emiYears}
                onChange={(e) => setEmiYears(Number(e.target.value))}
              />
            </div>

            <div className={styles.results}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Monthly EMI</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{emi.emi.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Interest</div>
                <div className={`${styles.resValue} ${styles.red}`}>
                  ₹{emi.totalInterest.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Payment</div>
                <div className={styles.resValue}>
                  ₹{emi.totalPayment.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {activeTab === "stepup" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>Step-up SIP Calculator</h3>
            <p className={styles.calcDesc}>
              Increase your SIP amount annually and see the power of growing
              investments.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Initial Monthly SIP</span>
                <span className={styles.sliderVal}>
                  ₹{stepupAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="500"
                max="100000"
                step="500"
                value={stepupAmount}
                onChange={(e) => setStepupAmount(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Annual Step-up %</span>
                <span className={styles.sliderVal}>{stepupStep}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={stepupStep}
                onChange={(e) => setStepupStep(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Annual Returns</span>
                <span className={styles.sliderVal}>{stepupRate}%</span>
              </div>
              <input
                type="range"
                min="6"
                max="20"
                step="0.5"
                value={stepupRate}
                onChange={(e) => setStepupRate(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Time Period</span>
                <span className={styles.sliderVal}>{stepupYears} yrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="1"
                value={stepupYears}
                onChange={(e) => setStepupYears(Number(e.target.value))}
              />
            </div>

            <div className={`${styles.results} ${styles.results4}`}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Invested</div>
                <div className={styles.resValue}>
                  ₹{stepup.invested.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Returns</div>
                <div className={styles.resValue}>
                  ₹{stepup.returns.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Value</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{stepup.fv.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Final Monthly SIP</div>
                <div className={styles.resValue}>
                  ₹{stepup.finalSip.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* SWP Calculator */}
      {activeTab === "swp" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>SWP Calculator</h3>
            <p className={styles.calcDesc}>
              Withdraw a fixed amount monthly from your corpus.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Initial Investment</span>
                <span className={styles.sliderVal}>
                  ₹{swpAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="100000"
                max="10000000"
                step="50000"
                value={swpAmount}
                onChange={(e) => setSwpAmount(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Monthly Withdrawal</span>
                <span className={styles.sliderVal}>
                  ₹{swpWithdrawal.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="200000"
                step="1000"
                value={swpWithdrawal}
                onChange={(e) => setSwpWithdrawal(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Annual Returns</span>
                <span className={styles.sliderVal}>{swpRate}%</span>
              </div>
              <input
                type="range"
                min="4"
                max="15"
                step="0.5"
                value={swpRate}
                onChange={(e) => setSwpRate(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Withdrawal Period</span>
                <span className={styles.sliderVal}>{swpYears} yrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={swpYears}
                onChange={(e) => setSwpYears(Number(e.target.value))}
              />
            </div>

            <div className={styles.results}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Withdrawn</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{swp.totalWithdrawn.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Remaining Corpus</div>
                <div className={styles.resValue}>
                  ₹{swp.remainingCorpus.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Corpus Status</div>
                <div className={styles.resValue}>{swp.status}</div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Retirement Planning Calculator */}
      {activeTab === "retire" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>Retirement Planning Calculator</h3>
            <p className={styles.calcDesc}>
              Find out how much you need to save monthly to retire comfortably.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Current Age</span>
                <span className={styles.sliderVal}>{retireAge} yrs</span>
              </div>
              <input
                type="range"
                min="20"
                max="55"
                step="1"
                value={retireAge}
                onChange={(e) => setRetireAge(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Retirement Age</span>
                <span className={styles.sliderVal}>{retireRetAge} yrs</span>
              </div>
              <input
                type="range"
                min="45"
                max="70"
                step="1"
                value={retireRetAge}
                onChange={(e) => setRetireRetAge(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Monthly Expenses Today</span>
                <span className={styles.sliderVal}>
                  ₹{retireExpense.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="500000"
                step="5000"
                value={retireExpense}
                onChange={(e) => setRetireExpense(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Inflation Rate</span>
                <span className={styles.sliderVal}>{retireInflation}%</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                step="0.5"
                value={retireInflation}
                onChange={(e) => setRetireInflation(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Expected Investment Returns</span>
                <span className={styles.sliderVal}>{retireRate}%</span>
              </div>
              <input
                type="range"
                min="6"
                max="18"
                step="0.5"
                value={retireRate}
                onChange={(e) => setRetireRate(Number(e.target.value))}
              />
            </div>

            <div className={`${styles.results} ${styles.results2}`}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>
                  Corpus Needed at Retirement
                </div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{retire.corpusNeeded.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Monthly SIP Required</div>
                <div className={styles.resValue}>
                  ₹{retire.sipRequired.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Monthly Expense Tracker */}
      {activeTab === "expense" && (
        <div className={styles.calcPanel}>
          <div className={styles.calcCard}>
            <h3 className={styles.calcTitle}>Monthly Expense Tracker</h3>
            <p className={styles.calcDesc}>
              Understand your spending and find how much you can invest each
              month.
            </p>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Monthly Income</span>
                <span className={styles.sliderVal}>
                  ₹{exIncome.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="500000"
                step="5000"
                value={exIncome}
                onChange={(e) => setExIncome(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Housing (Rent/EMI)</span>
                <span className={styles.sliderVal}>
                  ₹{exHousing.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={exHousing}
                onChange={(e) => setExHousing(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Food & Groceries</span>
                <span className={styles.sliderVal}>
                  ₹{exFood.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50000"
                step="500"
                value={exFood}
                onChange={(e) => setExFood(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Transport</span>
                <span className={styles.sliderVal}>
                  ₹{exTransport.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30000"
                step="500"
                value={exTransport}
                onChange={(e) => setExTransport(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Utilities & Bills</span>
                <span className={styles.sliderVal}>
                  ₹{exUtilities.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="20000"
                step="500"
                value={exUtilities}
                onChange={(e) => setExUtilities(Number(e.target.value))}
              />
            </div>

            <div className={styles.sliderRow}>
              <div className={styles.sliderLabel}>
                <span>Entertainment & Others</span>
                <span className={styles.sliderVal}>
                  ₹{exEntertainment.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50000"
                step="500"
                value={exEntertainment}
                onChange={(e) => setExEntertainment(Number(e.target.value))}
              />
            </div>

            <div className={`${styles.results} ${styles.results2}`}>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Total Expenses</div>
                <div className={`${styles.resValue} ${styles.red}`}>
                  ₹{expense.totalExpenses.toLocaleString()}
                </div>
              </div>
              <div className={styles.resCard}>
                <div className={styles.resLabel}>Available to Invest</div>
                <div className={`${styles.resValue} ${styles.green}`}>
                  ₹{expense.availableToInvest.toLocaleString()}
                </div>
              </div>
            </div>

            <div className={styles.note}>
              *Start a SIP with your investable surplus. Even ₹500/month makes a
              big difference!
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
