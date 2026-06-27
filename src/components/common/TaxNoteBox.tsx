import React from "react";
import styles from "./TaxNoteBox.module.css";

interface TaxNoteBoxProps {
  expenseRatio: number; // Expense Ratio in %
  netReturn: number; // Net Return in %
  grossReturn: number; // Gross Return in %
  ltcgTax: number; // LTCG Tax in %
  finalValue: string; // Final Value after LTCG Tax
  taxAmount: string; // LTCG Tax Amount
}

const TaxNoteBox: React.FC<TaxNoteBoxProps> = ({
  expenseRatio,
  netReturn,
  grossReturn,
  ltcgTax,
  finalValue,
  taxAmount,
}) => {
  return (
    <div className={styles.taxNoteBox}>
      <div className={styles.noteItem}>
        💼 Expense ratio <strong>{expenseRatio.toFixed(2)}%/yr</strong> applied.
        Net return: <strong>{netReturn.toFixed(2)}%</strong> (gross:{" "}
        {grossReturn.toFixed(2)}%). Your corpus reflects real post-fee growth.
      </div>
      <div className={`${styles.noteItem} ${styles.ltcgNote}`}>
        After LTCG tax (<strong>{ltcgTax}%</strong> on gains above ₹1.25L):{" "}
        <strong>{finalValue}</strong> (tax: <strong>{taxAmount}</strong>)
      </div>
    </div>
  );
};

export default TaxNoteBox;
