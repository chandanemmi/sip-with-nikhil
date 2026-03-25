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
            <div className="stat-num">19+</div>
            <div className="stat-lbl">Happy Clients</div>
          </div>
          <div>
            <div className="stat-num">₹14.5 Lakhs</div>
            <div className="stat-lbl">AUM Managed</div>
          </div>
        </div>
      </div>
      <div className="photo-card">
        <img
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop"
          alt="Nikhil Fredricks"
        />
        <div className="photo-overlay">
          <div className="photo-name">Nikhil Fredricks</div>
          <div className="photo-arn">ARN: 123456</div>
        </div>
      </div>
    </div>
  );
}
