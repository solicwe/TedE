import React, { useState } from "react";
import GpaCalculator from "./GpaCalculator";
import GpaxCalculator from "./GpaxCalculator";
import "./Calculator.css";

// รับ studentId มาจาก App โดยตรง
export default function Calculator({ onBack, studentId }) {
  const [mode, setMode] = useState("select");

  const backToSelect = () => setMode("select");

  return (
    <>
      {mode === "select" && (
        <div className="calculator-panel-container">
          <h2 className="calculator-title">เลือกประเภทการคำนวณเกรด</h2>
          <div className="calculator-divider" />
          <div className="calculator-scroll">
            <div className="calculator-card-grid">
              <div className="calculator-card">
                <h3>GPA</h3>
                <p>คำนวณเกรดเฉลี่ยรายวิชา</p>
                <button className="red-btn" onClick={() => setMode("gpa")}>
                  ไปยัง GPA Calculator
                </button>
              </div>

              <div className="calculator-card">
                <h3>GPAX</h3>
                <p>คำนวณเกรดเฉลี่ยรวมทุกเทอม</p>
                <button className="red-btn" onClick={() => setMode("gpax")}>
                  ไปยัง GPAX Calculator
                </button>
              </div>
            </div>

            <div className="calculator-button-row">
              <button className="red-btn" onClick={onBack}>
                ย้อนกลับ
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === "gpa" && (
        <GpaCalculator onBack={backToSelect} studentId={studentId}/>
      )}

      {mode === "gpax" && (
        <GpaxCalculator onBack={backToSelect} studentId={studentId}/>
      )}
    </>
  );
}
