"use client";

import { useState } from "react";
import styles from "./Products.module.css";

const mutualFunds = [
  {
    id: 1,
    category: "equity",
    badge: "Equity · Large Cap",
    name: "Mirae Asset Large Cap Fund",
    risk: "low",
    returns: [
      { period: "1Y", value: 14.2 },
      { period: "3Y", value: 16.8 },
      { period: "5Y", value: 18.1 },
    ],
  },
  {
    id: 2,
    category: "equity",
    badge: "Equity · Mid Cap",
    name: "Axis Midcap Fund",
    risk: "medium",
    returns: [
      { period: "1Y", value: 18.5 },
      { period: "3Y", value: 22.3 },
      { period: "5Y", value: 24.6 },
    ],
  },
  {
    id: 3,
    category: "elss",
    badge: "ELSS · Tax Saving",
    name: "Parag Parikh ELSS Tax Saver",
    risk: "medium",
    returns: [
      { period: "1Y", value: 19.1 },
      { period: "3Y", value: 23.4 },
      { period: "5Y", value: 26.2 },
    ],
    tag: "💰 Save up to ₹46,800 tax under Sec 80C",
  },
  {
    id: 4,
    category: "elss",
    badge: "ELSS · Tax Saving",
    name: "Mirae Asset ELSS Tax Saver",
    risk: "medium",
    returns: [
      { period: "1Y", value: 17.8 },
      { period: "3Y", value: 20.5 },
      { period: "5Y", value: 22.9 },
    ],
    tag: "💰 Save up to ₹46,800 tax under Sec 80C",
  },
  {
    id: 5,
    category: "debt",
    badge: "Debt · Short Duration",
    name: "HDFC Short Term Debt Fund",
    risk: "low",
    returns: [
      { period: "1Y", value: 7.4 },
      { period: "3Y", value: 6.9 },
      { period: "5Y", value: 7.2 },
    ],
  },
  {
    id: 6,
    category: "hybrid",
    badge: "Hybrid · Balanced",
    name: "ICICI Pru Balanced Advantage",
    risk: "medium",
    returns: [
      { period: "1Y", value: 12.3 },
      { period: "3Y", value: 14.7 },
      { period: "5Y", value: 15.9 },
    ],
  },
  // Missing funds added below
  {
    id: 7,
    category: "equity",
    badge: "Equity · Large Cap",
    name: "HDFC Top 100 Fund",
    risk: "low",
    returns: [
      { period: "1Y", value: 15.1 },
      { period: "3Y", value: 17.4 },
      { period: "5Y", value: 17.9 },
    ],
  },
  {
    id: 8,
    category: "equity",
    badge: "Equity · Index",
    name: "UTI Nifty 50 Index Fund",
    risk: "low",
    returns: [
      { period: "1Y", value: 13.8 },
      { period: "3Y", value: 15.9 },
      { period: "5Y", value: 16.4 },
    ],
  },
  {
    id: 9,
    category: "equity",
    badge: "Equity · Small Cap",
    name: "SBI Small Cap Fund",
    risk: "high",
    returns: [
      { period: "1Y", value: 22.4 },
      { period: "3Y", value: 28.1 },
      { period: "5Y", value: 31.5 },
    ],
    tag: "⏱ Best for 7–10+ year horizon",
  },
  {
    id: 10,
    category: "equity",
    badge: "Equity · Small Cap",
    name: "Axis Small Cap Fund",
    risk: "high",
    returns: [
      { period: "1Y", value: 21.8 },
      { period: "3Y", value: 26.9 },
      { period: "5Y", value: 29.4 },
    ],
    tag: "⏱ Best for 7–10+ year horizon",
  },
  {
    id: 11,
    category: "elss",
    badge: "ELSS · Tax Saving",
    name: "Canara Robeco Equity Tax Saver",
    risk: "medium",
    returns: [
      { period: "1Y", value: 16.3 },
      { period: "3Y", value: 18.7 },
      { period: "5Y", value: 21.4 },
    ],
    tag: "💰 Save up to ₹46,800 tax under Sec 80C",
  },
  {
    id: 12,
    category: "debt",
    badge: "Debt · Banking & PSU",
    name: "Axis Banking & PSU Debt Fund",
    risk: "low",
    returns: [
      { period: "1Y", value: 7.6 },
      { period: "3Y", value: 7.1 },
      { period: "5Y", value: 7.4 },
    ],
  },
  {
    id: 13,
    category: "hybrid",
    badge: "Hybrid · Equity Hybrid",
    name: "SBI Equity Hybrid Fund",
    risk: "medium",
    returns: [
      { period: "1Y", value: 14.8 },
      { period: "3Y", value: 16.2 },
      { period: "5Y", value: 17.4 },
    ],
  },
];

const bonds = [
  {
    id: 1,
    abbr: "TAT",
    issuer: "Tata Motors Finance Limited",
    rating: "aaa",
    ratingText: "AAA+",
    ytm: 7.75,
    maturity: "Aug 2026",
    freq: "—",
    faceValue: "₹10,00,000",
  },
  {
    id: 2,
    abbr: "NAT",
    issuer: "National Highways Infra Trust",
    rating: "aaa",
    ratingText: "AAA",
    ytm: 7.4,
    maturity: "Oct 2035",
    freq: "Half Yearly",
    faceValue: "₹300",
  },
  {
    id: 3,
    abbr: "INC",
    issuer: "InCred Financial Services Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.3,
    maturity: "Mar 2028",
    freq: "Quarterly",
    faceValue: "₹1,00,000",
  },
  {
    id: 4,
    abbr: "HIN",
    issuer: "Hinduja Leyland Finance Limited",
    rating: "aaa",
    ratingText: "AA+",
    ytm: 9.3,
    maturity: "Sep 2032",
    freq: "Yearly",
    faceValue: "₹1,00,000",
  },
  {
    id: 5,
    abbr: "MUT",
    issuer: "Muthoot Fincorp Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.25,
    maturity: "Mar 2029",
    freq: "Monthly",
    faceValue: "₹1,00,000",
  },
  {
    id: 6,
    abbr: "MUT",
    issuer: "Muthoot Fincorp Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.25,
    maturity: "Dec 2028",
    freq: "Monthly",
    faceValue: "₹1,00,000",
  },
  {
    id: 7,
    abbr: "MUT",
    issuer: "Muthoot Fincorp Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.25,
    maturity: "Oct 2028",
    freq: "Monthly",
    faceValue: "₹1,00,000",
  },
  {
    id: 8,
    abbr: "Ada",
    issuer: "Adani Enterprises Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 8.6,
    maturity: "Jan 2028",
    freq: "—",
    faceValue: "₹1,000",
  },
  {
    id: 9,
    abbr: "Ada",
    issuer: "Adani Enterprises Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 8.6,
    maturity: "Jan 2028",
    freq: "Yearly",
    faceValue: "₹1,000",
  },
  {
    id: 10,
    abbr: "HER",
    issuer: "Hero Fincorp Limited",
    rating: "aaa",
    ratingText: "AA+",
    ytm: 8.4,
    maturity: "Nov 2028",
    freq: "Yearly",
    faceValue: "₹10,00,000",
  },
  {
    id: 11,
    abbr: "PRO",
    issuer: "Profectus Capital Private Limited",
    rating: "a",
    ratingText: "A+",
    ytm: 10.7,
    maturity: "Jan 2028",
    freq: "Monthly",
    faceValue: "₹1,00,000",
  },
  {
    id: 12,
    abbr: "PRO",
    issuer: "Profectus Capital Private Limited",
    rating: "a",
    ratingText: "A+",
    ytm: 10.7,
    maturity: "Feb 2028",
    freq: "Monthly",
    faceValue: "₹10,000",
  },
  {
    id: 13,
    abbr: "VIV",
    issuer: "Vivriti Capital Limited",
    rating: "a",
    ratingText: "A+",
    ytm: 10.45,
    maturity: "May 2028",
    freq: "Quarterly",
    faceValue: "₹10,000",
  },
  {
    id: 14,
    abbr: "U",
    issuer: "Ugro Capital Limited",
    rating: "a",
    ratingText: "A+",
    ytm: 10.4,
    maturity: "Feb 2027",
    freq: "Monthly",
    faceValue: "₹10,000",
  },
  {
    id: 15,
    abbr: "VIV",
    issuer: "Vivriti Capital Limited",
    rating: "a",
    ratingText: "A+",
    ytm: 10.35,
    maturity: "Nov 2027",
    freq: "Quarterly",
    faceValue: "₹10,000",
  },
  {
    id: 16,
    abbr: "SAM",
    issuer: "Sammaan Capital Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 10.2,
    maturity: "Sep 2026",
    freq: "Yearly",
    faceValue: "₹1,000",
  },
  {
    id: 17,
    abbr: "INC",
    issuer: "InCred Financial Services Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.35,
    maturity: "Dec 2027",
    freq: "Quarterly",
    faceValue: "₹1,00,000",
  },
  {
    id: 18,
    abbr: "IKF",
    issuer: "IKF Finance Limited",
    rating: "aa",
    ratingText: "AA-",
    ytm: 9.35,
    maturity: "Mar 2028",
    freq: "Quarterly",
    faceValue: "₹10,000",
  },
];

export default function Products() {
  const [mfFilter, setMfFilter] = useState("all");

  const filteredFunds =
    mfFilter === "all"
      ? mutualFunds
      : mutualFunds.filter((f) => f.category === mfFilter);

  return (
    <>
      {/* Mutual Funds Section */}
      <section
        id="mutual-funds"
        style={{ marginTop: "2rem", marginBottom: "2rem" }}
      >
        <h2 className={styles.sectionTitle}>Mutual Funds</h2>
        <p className={styles.sectionSub}>
          Invest in top-rated funds via NJ Wealth — AMFI registered, paperless,
          fully guided.
        </p>

        <div className={styles.mfCategories}>
          {["all", "equity", "elss", "debt", "hybrid"].map((cat) => (
            <button
              key={cat}
              className={`${styles.mfCat} ${
                mfFilter === cat ? styles.active : ""
              }`}
              onClick={() => setMfFilter(cat)}
            >
              {cat === "all" && "All"}
              {cat === "equity" && "Equity"}
              {cat === "elss" && "ELSS (Tax Saving)"}
              {cat === "debt" && "Debt"}
              {cat === "hybrid" && "Hybrid"}
            </button>
          ))}
        </div>

        <div className={styles.mfGrid}>
          {filteredFunds.map((fund) => (
            <div key={fund.id} className={styles.mfCard}>
              <div className={styles.mfTop}>
                <span className={`${styles.mfBadge} ${styles[fund.category]}`}>
                  {fund.badge}
                </span>
                <span className={`${styles.mfRisk} ${styles[fund.risk]}`}>
                  {fund.risk === "low" ? "Low Risk" : "Moderate"}
                </span>
              </div>
              <div className={styles.mfName}>{fund.name}</div>
              <div className={styles.mfReturns}>
                {fund.returns.map((ret) => (
                  <div key={ret.period} className={styles.mfRetItem}>
                    <div className={`${styles.mfRetVal} ${styles.green}`}>
                      {ret.value}%
                    </div>
                    <div className={styles.mfRetLbl}>{ret.period}</div>
                  </div>
                ))}
              </div>
              {fund.tag && <div className={styles.mfTagRow}>{fund.tag}</div>}
              <a
                className={styles.mfInvestBtn}
                href={`https://wa.me/919731094521?text=Hi%20Nikhil%2C%20I%27m%20interested%20in%20${fund.name}!`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Invest via Nikhil →
              </a>
            </div>
          ))}
        </div>

        <div className={styles.note}>
          *Returns shown are indicative past performance. Mutual fund
          investments are subject to market risks. Please read all scheme
          related documents carefully.
        </div>
      </section>

      {/* Bonds Section */}
      <section id="bonds" style={{ marginTop: "2rem" }}>
        <div className={styles.asperoHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              Bond Market{" "}
              <span className={styles.asperoPowered}>via Aspero</span>
            </h2>
            <p className={styles.sectionSub}>
              Earn fixed, predictable returns with corporate & government bonds.
              Lower risk, higher than FD.
            </p>
          </div>
          <div className={styles.asperoBadge}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0F6E56"
              strokeWidth="2"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            Aspero
          </div>
        </div>

        <div className={styles.bondWhy}>
          <div className={styles.bondWhyItem}>
            <div className={styles.bondWhyIcon}>📈</div>
            <div>
              <div className={styles.bondWhyTitle}>8–13% Returns</div>
              <div className={styles.bondWhySub}>
                Better than FD, lower risk than equity
              </div>
            </div>
          </div>
          <div className={styles.bondWhyItem}>
            <div className={styles.bondWhyIcon}>🔒</div>
            <div>
              <div className={styles.bondWhyTitle}>Fixed Income</div>
              <div className={styles.bondWhySub}>
                Know exactly what you earn upfront
              </div>
            </div>
          </div>
          <div className={styles.bondWhyItem}>
            <div className={styles.bondWhyIcon}>🏢</div>
            <div>
              <div className={styles.bondWhyTitle}>SEBI Regulated</div>
              <div className={styles.bondWhySub}>
                Listed, rated, and transparent
              </div>
            </div>
          </div>
        </div>

        <div className={styles.bondGrid}>
          {bonds.map((bond) => (
            <div key={bond.id} className={styles.bondCard}>
              <div className={styles.bondTopRow}>
                <div className={styles.bondIssuerWrap}>
                  <div className={styles.bondAbbr}>{bond.abbr}</div>
                  <div className={styles.bondIssuer}>{bond.issuer}</div>
                </div>
              </div>
              <div className={styles.bondTags}>
                <span className={`${styles.bondRating} ${styles[bond.rating]}`}>
                  {bond.ratingText}
                </span>
                <span className={styles.bondTypeTag}>NCD</span>
              </div>
              <div className={styles.bondMetrics}>
                <div className={styles.bondMetric}>
                  <div className={styles.bondMetricVal}>{bond.ytm}%</div>
                  <div className={styles.bondMetricLbl}>Yield to maturity</div>
                </div>
                <div className={styles.bondMetric}>
                  <div className={styles.bondMetricVal}>{bond.maturity}</div>
                  <div className={styles.bondMetricLbl}>Maturity</div>
                </div>
                <div className={styles.bondMetric}>
                  <div className={styles.bondMetricVal}>{bond.freq}</div>
                  <div className={styles.bondMetricLbl}>
                    Int. repayment freq.
                  </div>
                </div>
                <div className={styles.bondMetric}>
                  <div className={styles.bondMetricVal}>{bond.faceValue}</div>
                  <div className={styles.bondMetricLbl}>Face value</div>
                </div>
              </div>
              <a
                className={styles.bondCta}
                href={`https://wa.me/919731094521?text=Hi%20Nikhil%2C%20I%27m%20interested%20in%20${bond.issuer}%20bond!`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Invest via Nikhil →
              </a>
            </div>
          ))}
        </div>

        <div className={styles.note}>
          *Bond availability and yields change frequently. Contact Nikhil for
          current listings. Bonds are subject to credit risk. Please read the
          offer document carefully before investing.
        </div>
      </section>
    </>
  );
}
