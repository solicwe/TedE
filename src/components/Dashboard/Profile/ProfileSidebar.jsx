import React, { useEffect, useState } from "react";
import { updateProfile } from "../../../data/store.js";
import ProfileIcon from "../../../assets/Icons/Profile.png";

const STATUSES = ["กำลังศึกษา", "สำเร็จการศึกษา", "พ้นสภาพ"];

const ProfileSidebar = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ first: "", last: "", email: "", status: "" });
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && isEditing) {
      setDraft({
        first: user.FirstName_TH || "",
        last: user.LastName_TH || "",
        email: user.Email || "",
        status: user.Status_Student || STATUSES[0],
      });
    }
  }, [user, isEditing]);

  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }));

  const startEdit = () => {
    setMsg({ text: "", ok: false });
    setIsEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateProfile(user.Student_ID, draft);
      onUpdate?.(updated);
      setMsg({ text: "บันทึกโปรไฟล์แล้ว", ok: true });
      setIsEditing(false);
    } catch (err) {
      setMsg({ text: err.message || "บันทึกไม่สำเร็จ", ok: false });
    } finally {
      setSaving(false);
    }
  };

  const rows = [
    ["รหัสนักศึกษา", user?.Student_ID],
    ["มหาวิทยาลัย", user?.UniversityName_TH],
    ["คณะ", user?.FacultyName_TH],
    ["สาขา", user?.DeptName_TH],
    ["ปีที่เข้า", user?.EntryYear],
  ];

  return (
    <section className="calculator-card dash-profile" aria-label="โปรไฟล์">
      <div className="dash-profile-head">
        <img src={ProfileIcon} alt="" />
        <h3>{user?.DisplayName || "Guest"}</h3>
      </div>

      {!isEditing ? (
        <>
          <dl className="dash-info">
            {rows.map(([l, v]) => <InfoRow key={l} label={l} value={v} />)}
            <InfoRow label="อีเมล" value={user?.Email} />
            <InfoRow label="สถานะ" value={user?.Status_Student} />
          </dl>
          {msg.text && <div className={`profile-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}
          <button type="button" className="ghost-btn" onClick={startEdit}>แก้ไขโปรไฟล์</button>
        </>
      ) : (
        <div className="dash-edit">
          <Field label="ชื่อ" value={draft.first} onChange={set("first")} />
          <Field label="นามสกุล" value={draft.last} onChange={set("last")} />
          <Field label="อีเมล" type="email" value={draft.email} onChange={set("email")} />
          <label>
            สถานะ
            <select value={draft.status} onChange={(e) => set("status")(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          {msg.text && <div className={`profile-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}

          <div className="dash-edit-buttons">
            <button type="button" className="red-btn" onClick={handleSave} disabled={saving}>{saving ? "กำลังบันทึก..." : "บันทึก"}</button>
            <button type="button" className="red-btn ghost" onClick={() => setIsEditing(false)}>ยกเลิก</button>
          </div>
        </div>
      )}
    </section>
  );
};

const InfoRow = ({ label, value }) => (
  <>
    <dt>{label}</dt>
    <dd>{value || "-"}</dd>
  </>
);

const Field = ({ label, value, onChange, type = "text" }) => (
  <label>
    {label}
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
  </label>
);

export default ProfileSidebar;
