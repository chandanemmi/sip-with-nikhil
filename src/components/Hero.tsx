"use client";

import "./Hero.css";

export default function Hero() {
  const scrollToCalculators = () => {
    console.log("Scrolling to calculators...");
    const calculatorSection = document.getElementById("calculators");
    if (calculatorSection) {
      calculatorSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToContact = () => {
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="hero">
      <div>
        <div className="hero-tag">Mutual Fund Advisor & Distributor</div>
        <h1>
          Grow your wealth <em>smarter,</em> not harder.
        </h1>
        <p>
          Expert mutual fund and insurance guidance tailored to your goals.
          Trusted partner of NJ Wealth and Aditya Birla Insurance.
        </p>
        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginTop: "1.25rem",
          }}
        >
          <button className="btn-primary" onClick={scrollToCalculators}>
            Try Calculators
          </button>
          <button className="btn-outline" onClick={scrollToContact}>
            Get in Touch
          </button>
        </div>
        <div className="hero-stats">
          <div>
            <div className="stat-num">21</div>
            <div className="stat-lbl">Happy Clients</div>
          </div>
          <div>
            <div className="stat-num">₹20 Lakhs</div>
            <div className="stat-lbl">AUM Managed</div>
          </div>
        </div>
      </div>
      <div className="photo-card">
        <img
          src="/images/nikhil-profile.jpeg"
          alt="Nikhil Fredricks"
          width={400}
          height={400}
          className="photo-image"
        />
        <div className="photo-overlay">
          <div className="photo-name">Nikhil Fredricks</div>
          <div className="photo-arn">ARN-315319 · AMFI Registered</div>
        </div>
      </div>
    </div>
  );
}
