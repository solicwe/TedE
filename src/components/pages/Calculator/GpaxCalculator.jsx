import React, { useEffect, useState } from "react";
import "./Calculator.css";
import { creditOf, listEnrollments } from "../../../data/store.js";
import { byTerm, formatGpa, summarize } from "../../../lib/grades.js";
import TermChart from "../../common/TermChart.jsx";

export default function GpaxCalculator({ onBack, studentId }) {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    listEnrollments(studentId).then(setRows);
  }, [studentId]);

  const terms = rows ? byTerm(rows, creditOf) : [];
  const overall = summarize(rows || [], creditOf);
  const trend = terms.length > 1 ? terms[terms.length - 1].gpa - terms[terms.length - 2].gpa : 0;

  return (
    <div className="calculator-panel-container gpa-panel">
      <div className="gpa-header">
        <div>
          <h2 className="calculator-title">GPAX Overview</h2>
          <p className="gpa-subtitle">เกรดเฉลี่ยรายเทอมและ GPAX รวม จากผลการเรียนที่บันทึกไว้</p>
        </div>
        <div className="gpa-chip-row">
          <span className="gpa-chip">Student ID: <strong>{studentId}</strong></span>
          <span className="gpa-chip">เทอมที่มีเกรด: <strong>{terms.length}</strong></span>
          <span className="gpa-chip gpa-chip-highlight">GPAX: <strong>{formatGpa(overall.gpa)}</strong></span>
        </div>
      </div>

      <div className="calculator-divider" />

      <div className="calculator-scroll">
        {rows && terms.length === 0 && (
          <p className="gpa-text-muted">ยังไม่มีผลการเรียน เพิ่มได้ที่ GPA Calculator แล้วกด “บันทึกผลการเรียน”</p>
        )}

        {terms.length > 0 && (
          <>
            <div className="gpa-summary-bar">
              <div>
                <p>หน่วยกิตรวม: <strong>{overall.totalCredits}</strong> หน่วยกิต</p>
                <p>คะแนนสะสม (เกรด x หน่วยกิต): <strong>{overall.totalPoints.toFixed(2)}</strong></p>
                {terms.length > 1 && (
                  <p>
                    เทอมล่าสุดเทียบเทอมก่อน:{" "}
                    <strong className={trend >= 0 ? "trend-up" : "trend-down"}>
                      {trend >= 0 ? "ขึ้น" : "ลง"} {Math.abs(trend).toFixed(2)}
                    </strong>
                  </p>
                )}
              </div>
              <div className="gpa-summary-gpa">
                <span>GPAX</span>
                <strong>{formatGpa(overall.gpa)}</strong>
              </div>
            </div>

            <TermChart terms={terms} />

            <div className="gpa-table-wrapper">
              <div className="gpa-table-header gpax-grid">
                <span>ปีการศึกษา</span>
                <span>เทอม</span>
                <span className="gpa-col-right">หน่วยกิต</span>
                <span className="gpa-col-right">คะแนนสะสม</span>
                <span className="gpa-col-center">GPA</span>
              </div>
              {terms.map((t) => (
                <div key={`${t.year}_${t.sem}`} className="gpa-table-row gpax-grid">
                  <span>{t.year}</span>
                  <span>เทอม {t.sem}</span>
                  <span className="gpa-col-right">{t.totalCredits}</span>
                  <span className="gpa-col-right">{t.totalPoints.toFixed(2)}</span>
                  <span className="gpa-col-center"><strong>{formatGpa(t.gpa)}</strong></span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="calculator-button-row gpa-button-row">
          <button className="red-btn ghost" onClick={onBack}>ย้อนกลับ</button>
        </div>
      </div>
    </div>
  );
}
