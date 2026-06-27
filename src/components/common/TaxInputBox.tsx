import React from "react";
import styles from "./TaxInputBox.module.css";

interface TaxInputBoxProps {
  title: string;
  subtitle?: string;
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  buttons?: { label: string; value: number }[];
  onInput: (value: number) => void;
  onButtonClick?: (value: number) => void;
  borderColor: string;
  bgColor: string;
  textColor: string;
}

const TaxInputBox: React.FC<TaxInputBoxProps> = ({
  title,
  subtitle,
  id,
  value,
  min,
  max,
  step,
  unit,
  buttons,
  onInput,
  onButtonClick,
  borderColor,
  bgColor,
  textColor,
}) => {
  return (
    <div
      className={styles.taxInputBox}
      style={{
        borderColor: borderColor,
        backgroundColor: bgColor,
      }}
    >
      <div
        className={styles.taxInputBoxTitle}
        style={{
          color: textColor,
        }}
      >
        {title}
      </div>
      {subtitle && <div className={styles.taxInputBoxSubtitle}>{subtitle}</div>}
      <div className={styles.taxInputRow}>
        <input
          type="number"
          id={id}
          value={value}
          min={min}
          max={max}
          step={step}
          className={styles.taxInputField}
          style={{
            borderColor: borderColor,
            backgroundColor: bgColor,
            color: textColor,
          }}
          onChange={(e) => onInput(parseFloat(e.target.value))}
        />
        <span
          className={styles.taxInputUnit}
          style={{
            color: textColor,
          }}
        >
          {unit}
        </span>
      </div>
      {buttons && (
        <div className={styles.taxInputButtons}>
          {buttons.map((button, index) => (
            <button
              key={index}
              className={styles.taxInputButton}
              style={{
                borderColor: borderColor,
                backgroundColor: bgColor,
                color: textColor,
              }}
              onClick={() => onButtonClick && onButtonClick(button.value)}
            >
              {button.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaxInputBox;
