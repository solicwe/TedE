import React, { useEffect, useMemo, useState } from "react";
import "./Calculator.css";
import { creditOf, listCourses, saveEnrollments } from "../../../data/store.js";
import { GRADE_LETTERS, formatGpa, summarize } from "../../../lib/grades.js";

const YEARS = [2564, 2565, 2566, 2567, 2568, 2569, 2570];
const SEMS = [
  { value: "1", label: "เทอม 1" },
  { value: "2", label: "เทอม 2" },
];

let rowSeq = 0;

export default function GpaCalculator({ onBack, studentId }) {
  const [courses, setCourses] = useState([]);
  const [selectValue, setSelectValue] = useState("");
  const [rows, setRows] = useState([]); // { id, courseId, year, sem, grade }
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCourses().then(setCourses);
  }, []);

  const say = (text, ok = false) => setMsg({ text, ok });
  const courseOf = (id) => courses.find((c) => c.id === id);

  const addCourseRow = () => {
    if (!selectValue) return say("เลือกวิชาจากรายการก่อน");
    if (rows.some((r) => r.courseId === selectValue)) return say("วิชานี้อยู่ในรายการแล้ว");
    const last = rows[rows.length - 1];
    // A new row starts with the year and term of the row above, since most courses share a term.
    setRows((prev) => [...prev, { id: ++rowSeq, courseId: selectValue, year: last?.year || "", sem: last?.sem || "", grade: "" }]);
    setSelectValue("");
    say("");
  };

  const updateRow = (id, field, value) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    say("");
  };

  const removeRow = (id) => setRows((prev) => prev.filter((r) => r.id !== id));

  // Updates as soon as a grade is picked; rows without a grade are left out.
  const { totalCredits, gpa } = useMemo(() => summarize(rows, creditOf), [rows]);

  const save = async () => {
    if (rows.length === 0) return say("เพิ่มอย่างน้อย 1 วิชาก่อนบันทึก");
    if (rows.some((r) => !r.year || !r.sem || !r.grade)) return say("เลือกปีการศึกษา เทอม และเกรดให้ครบทุกวิชา");
    setSaving(true);
    try {
      await saveEnrollments(studentId, rows);
      say(`บันทึก ${rows.length} วิชาแล้ว ดูผลรวมทุกเทอมได้ที่ GPAX และ Files`, true);
      setRows([]);
    } catch (err) {
      say(err.message || "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="calculator-panel-container gpa-panel">
      <div className="gpa-header">
        <div>
          <h2 className="calculator-title">GPA Calculator</h2>
          <p className="gpa-subtitle">เลือกวิชา กำหนดปีการศึกษา เทอม และเกรด แล้ว GPA จะคำนวณให้ทันที</p>
        </div>
        <div className="gpa-chip-row">
          <span className="gpa-chip">Student ID: <strong>{studentId}</strong></span>
          <span className="gpa-chip">วิชาในรายการ: <strong>{rows.length}</strong></span>
          <span className="gpa-chip gpa-chip-highlight">GPA: <strong>{formatGpa(gpa)}</strong></span>
        </div>
      </div>

      <div className="calculator-divider" />

      <div className="calculator-scroll">
        {msg.text && <div className={`calculator-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}

        <div className="control-row gpa-select-row">
          <label className="glass-label" htmlFor="gpa-course">เลือกวิชา</label>
          <select id="gpa-course" className="select-course" value={selectValue} onChange={(e) => setSelectValue(e.target.value)}>
            <option value="">-- เลือกวิชา --</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id} disabled={rows.some((r) => r.courseId === c.id)}>
                {`${c.id} ${c.th} (${c.credit} หน่วยกิต)`}
              </option>
            ))}
          </select>
          <div className="gpa-select-buttons">
            <button className="red-btn" onClick={addCourseRow}>เพิ่มวิชา</button>
            <button className="red-btn ghost" onClick={() => setRows([])} disabled={!rows.length}>ล้างรายการ</button>
          </div>
        </div>

        <div className="gpa-table-wrapper">
          <div className="gpa-table-header gpa-grid">
            <span>ปีการศึกษา</span>
            <span>เทอม</span>
            <span>วิชา</span>
            <span className="gpa-col-right">หน่วยกิต</span>
            <span className="gpa-col-center">เกรด</span>
            <span className="gpa-col-center" aria-label="ลบ" />
          </div>

          {rows.length === 0 && (
            <p className="gpa-text-muted">ยังไม่มีวิชาในรายการ เลือกวิชาแล้วกด “เพิ่มวิชา”</p>
          )}

          {rows.map((row) => {
            const c = courseOf(row.courseId);
            return (
              <div key={row.id} className="gpa-table-row gpa-grid">
                <span>
                  <select className="glass-input" aria-label="ปีการศึกษา" value={row.year} onChange={(e) => updateRow(row.id, "year", e.target.value)}>
                    <option value="">ปี</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </span>
                <span>
                  <select className="glass-input" aria-label="เทอม" value={row.sem} onChange={(e) => updateRow(row.id, "sem", e.target.value)}>
                    <option value="">เทอม</option>
                    {SEMS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </span>
                <span className="gpa-col-name"><strong>{c?.id}</strong> {c?.th}</span>
                <span className="gpa-col-right">{c?.credit}</span>
                <span className="gpa-col-center">
                  <select className="glass-input" aria-label="เกรด" value={row.grade} onChange={(e) => updateRow(row.id, "grade", e.target.value)}>
                    <option value="">เกรด</option>
                    {GRADE_LETTERS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </span>
                <span className="gpa-col-center">
                  <button className="red-btn small" onClick={() => removeRow(row.id)} aria-label={`ลบ ${c?.id}`}>ลบ</button>
                </span>
              </div>
            );
          })}
        </div>

        <div className="gpa-summary-bar">
          <div>
            <p>วิชาที่มีเกรดแล้ว: <strong>{rows.filter((r) => r.grade).length}</strong> วิชา</p>
            <p>หน่วยกิตรวม: <strong>{totalCredits}</strong> หน่วยกิต</p>
          </div>
          <div className="gpa-summary-gpa">
            <span>GPA</span>
            <strong>{formatGpa(gpa)}</strong>
          </div>
        </div>

        <div className="calculator-button-row gpa-button-row">
          <button className="red-btn" onClick={save} disabled={saving}>{saving ? "กำลังบันทึก..." : "บันทึกผลการเรียน"}</button>
          <button className="red-btn ghost" onClick={onBack}>ย้อนกลับ</button>
        </div>
      </div>
    </div>
  );
}
