import React, { useEffect, useMemo, useState } from "react";
import { getMasterData, signUp } from "../../data/store.js";
import "./Auth.css";

export default function SignUpForm({ onBack, onComplete }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
    confirm: "",
    studentId: "",
    prenameId: "",
    firstName: "",
    lastName: "",
    universityId: "",
    facultyId: "",
    deptId: "",
    entryYear: "",
    yearLevel: "",
    gender: "",
    email: "",
    status: "กำลังศึกษา",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [master, setMaster] = useState({ prenames: [], universities: [], faculties: [], departments: [] });

  useEffect(() => {
    getMasterData().then(setMaster);
  }, []);

  // Departments of the chosen faculty only; picking another faculty clears the department.
  const deptOptions = useMemo(
    () => master.departments.filter((d) => d.facultyId === form.facultyId),
    [master.departments, form.facultyId],
  );

  const set = (k, v) => {
    setForm((s) => ({ ...s, [k]: v, ...(k === "facultyId" ? { deptId: "" } : {}) }));
    setMsg("");
  };

  const submit = async (e) => {
    e?.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      onComplete?.(await signUp(form));
    } catch (err) {
      setMsg(err.message || "สมัครไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scroll-wrap">
      <form className="form-wrap" onSubmit={submit}>
        <h2>Create Account</h2>

        <label htmlFor="su-1">Username</label>
        <input id="su-1" value={form.username} onChange={(e) => set("username", e.target.value)} />

        <label htmlFor="su-2">Password</label>
        <input id="su-2" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} />

        <label htmlFor="su-3">Confirm Password</label>
        <input id="su-3" type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} />

        <label htmlFor="su-4">Student ID</label>
        <input id="su-4" value={form.studentId} onChange={(e) => set("studentId", e.target.value)} />

        <label htmlFor="su-5">Prename</label>
        <select id="su-5" value={form.prenameId} onChange={(e) => set("prenameId", e.target.value)}>
          <option value="">-- เลือกคำนำหน้า --</option>
          {master.prenames.map((p) => (
            <option key={p.id} value={p.id}>{p.th}</option>
          ))}
        </select>

        <label htmlFor="su-6">First Name (TH)</label>
        <input id="su-6" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />

        <label htmlFor="su-7">Last Name (TH)</label>
        <input id="su-7" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />

        <label htmlFor="su-8">University</label>
        <select id="su-8" value={form.universityId} onChange={(e) => set("universityId", e.target.value)}>
          <option value="">-- เลือกมหาวิทยาลัย --</option>
          {master.universities.map((u) => (
            <option key={u.id} value={u.id}>{u.th}</option>
          ))}
        </select>

        <label htmlFor="su-9">Faculty</label>
        <select id="su-9" value={form.facultyId} onChange={(e) => set("facultyId", e.target.value)}>
          <option value="">-- เลือกคณะ --</option>
          {master.faculties.map((f) => (
            <option key={f.id} value={f.id}>{f.th}</option>
          ))}
        </select>

        <label htmlFor="su-10">Department</label>
        <select id="su-10" value={form.deptId} onChange={(e) => set("deptId", e.target.value)} disabled={!form.facultyId}>
          <option value="">{form.facultyId ? "-- เลือกภาควิชา --" : "เลือกคณะก่อน"}</option>
          {deptOptions.map((d) => (
            <option key={d.id} value={d.id}>{d.th}</option>
          ))}
        </select>

        <label htmlFor="su-11">Entry Year</label>
        <input id="su-11" value={form.entryYear} onChange={(e) => set("entryYear", e.target.value)} placeholder="เช่น 2567" />

        <label htmlFor="su-12">Year Level</label>
        <select id="su-12" value={form.yearLevel} onChange={(e) => set("yearLevel", e.target.value)}>
          <option value="">-- ชั้นปี --</option>
          <option value="1">ปี 1</option>
          <option value="2">ปี 2</option>
          <option value="3">ปี 3</option>
          <option value="4">ปี 4</option>
          <option value="5">ปี 5+</option>
        </select>

        <label htmlFor="su-13">Gender</label>
        <select id="su-13" value={form.gender} onChange={(e) => set("gender", e.target.value)}>
          <option value="">-- เลือกเพศ --</option>
          <option value="ชาย">ชาย</option>
          <option value="หญิง">หญิง</option>
          <option value="อื่นๆ">อื่นๆ</option>
        </select>

        <label htmlFor="su-14">Email</label>
        <input id="su-14" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />

        <label htmlFor="su-15">Status</label>
        <select id="su-15" value={form.status} onChange={(e) => set("status", e.target.value)}>
          <option value="กำลังศึกษา">กำลังศึกษา</option>
          <option value="สำเร็จการศึกษา">สำเร็จการศึกษา</option>
          <option value="พ้นสภาพ">พ้นสภาพ</option>
        </select>

        {msg && <p className="form-msg" role="alert">{msg}</p>}

        <button className="primary-btn" disabled={loading} type="submit">
          {loading ? "กำลังสมัคร..." : "Sign Up"}
        </button>

        <button type="button" className="link" onClick={onBack}>Back to Login</button>
      </form>
    </div>
  );
}
