import React, { useEffect, useState } from "react";
import GlassButton from "../../common/GlassButton/GlassButton.jsx";
import { updateProfile } from "../../../data/store.js";
import "./ProfileSidebar.css";
import LogoTedE from "../../../assets/Icons/tedeLogo.png";
import ProfileIcon from "../../../assets/Icons/Profile.png";

const STATUSES = ["กำลังศึกษา", "สำเร็จการศึกษา", "พ้นสภาพ"];

const ProfileSidebar = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ first: "", last: "", email: "", status: "" });
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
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
      setTimeout(() => setIsEditing(false), 500);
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
    <div className="profile-panel-container active">
      <div className="profile-avatar">
        <img src={ProfileIcon} alt="" />
      </div>

      <h3 className="profile-name">{user?.DisplayName || "Guest"}</h3>
      <div className="profile-divider" />

      <div className="profile-scroll">
        {!isEditing ? (
          <>
            <InfoRow label="ชื่อ" value={user?.DisplayName} />
            {rows.map(([l, v]) => <InfoRow key={l} label={l} value={v} />)}
            <InfoRow label="อีเมล" value={user?.Email} />
            <InfoRow label="สถานะ" value={user?.Status_Student} />

            <div className="profile-footer">
              <GlassButton imageSrc={ProfileIcon} text="Edit Profile" onClick={startEdit} className="wide" />
            </div>
          </>
        ) : (
          <div className="profile-edit-section">
            <Field label="ชื่อ" value={draft.first} onChange={set("first")} />
            <Field label="นามสกุล" value={draft.last} onChange={set("last")} />
            {rows.map(([l, v]) => <InfoRow key={l} label={l} value={v} />)}
            <Field label="อีเมล" type="email" value={draft.email} onChange={set("email")} />
            <label className="glass-label">
              สถานะ
              <select value={draft.status} onChange={(e) => set("status")(e.target.value)} className="glass-select">
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>

            {msg.text && <div className={`profile-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}

            <div className="profile-button-row">
              <GlassButton imageSrc={ProfileIcon} text={saving ? "Saving..." : "Save"} onClick={handleSave} className="wide" />
              <GlassButton imageSrc={LogoTedE} text="Cancel" onClick={() => setIsEditing(false)} className="wide" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="info-row">
    <div className="info-label">{label}</div>
    <div className="info-value">{value || "-"}</div>
  </div>
);

const Field = ({ label, value, onChange, type = "text" }) => (
  <label className="glass-label">
    {label}
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="glass-input" />
  </label>
);

export default ProfileSidebar;
