import React, { useEffect, useState } from "react";
import "./Files.css";
import { creditOf, listCourses, listEnrollments } from "../../../data/store.js";
import { byTerm, formatGpa, summarize } from "../../../lib/grades.js";

// Transcript: every saved grade, grouped by academic year and term.
export default function Files({ currentUser, onBack }) {
  const studentId = currentUser?.Student_ID;
  const [rows, setRows] = useState(null);
  const [names, setNames] = useState({});

  useEffect(() => {
    listEnrollments(studentId).then(setRows);
    listCourses().then((list) => setNames(Object.fromEntries(list.map((c) => [c.id, c.th]))));
  }, [studentId]);

  const terms = rows ? byTerm(rows, creditOf) : [];
  const overall = summarize(rows || [], creditOf);

  return (
    <div className="files-container">
      <h2 className="files-title">ผลการเรียนรายเทอม</h2>
      <p className="files-sub">
        {currentUser?.DisplayName} ({studentId}), GPAX <strong>{formatGpa(overall.gpa)}</strong>, {overall.totalCredits} หน่วยกิต
      </p>

      <div className="files-scroll">
        {rows && terms.length === 0 && (
          <p className="files-msg">ยังไม่มีผลการเรียน เพิ่มได้ที่ GPA Calculator</p>
        )}

        {terms.map((t) => (
          <section key={`${t.year}_${t.sem}`} className="term-box">
            <h3>ปีการศึกษา {t.year}, เทอม {t.sem}</h3>
            <table className="term-table">
              <thead>
                <tr>
                  <th>รหัสวิชา</th>
                  <th>ชื่อวิชา</th>
                  <th>หน่วยกิต</th>
                  <th>เกรด</th>
                </tr>
              </thead>
              <tbody>
                {t.rows.map((c) => (
                  <tr key={c.courseId}>
                    <td>{c.courseId}</td>
                    <td>{names[c.courseId] || "-"}</td>
                    <td>{creditOf(c.courseId)}</td>
                    <td>{c.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="term-summary">
              <span>{t.totalCredits} หน่วยกิต</span>
              <strong>GPA เทอมนี้ {formatGpa(t.gpa)}</strong>
            </div>
          </section>
        ))}
      </div>

      <button className="red-btn" onClick={onBack}>ย้อนกลับ</button>
    </div>
  );
}
