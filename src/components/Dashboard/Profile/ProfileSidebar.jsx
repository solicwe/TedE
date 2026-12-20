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

  const toggleEdit = (state) => {
    setMsg({ text: "", ok: false });
    setIsEditing(state);
  };

  const handleSave = async () => {
    if (saving) return;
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

  const fullName = user?.DisplayName || "Guest";
  const fixedRows = [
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

      {!isEditing && <h3 className="profile-name">{fullName}</h3>}
      <div className="profile-divider" />

      <div className="profile-scroll">
        {!isEditing ? (
          <>
            <GlassInfoRow label="ชื่อ" value={fullName} />
            {fixedRows.map(([l, v]) => <GlassInfoRow key={l} label={l} value={v} />)}
            <GlassInfoRow label="อีเมล" value={user?.Email} />
            <GlassInfoRow label="สถานะ" value={user?.Status_Student} />

            {msg.text && <div className={`profile-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}

            <div className="profile-footer">
              <GlassButton imageSrc={ProfileIcon} text="Edit Profile" onClick={() => toggleEdit(true)} className="wide" />
            </div>
          </>
        ) : (
          <div className="profile-edit-section">
            <GlassInput label="ชื่อ" value={draft.first} onChange={set("first")} />
            <GlassInput label="นามสกุล" value={draft.last} onChange={set("last")} />
            {fixedRows.map(([l, v]) => <GlassInfoRow key={l} label={l} value={v} />)}
            <GlassInput label="อีเมล" type="email" value={draft.email} onChange={set("email")} />
            <label className="glass-label">
              สถานะ:
              <select value={draft.status} onChange={(e) => set("status")(e.target.value)} className="glass-select">
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>

            {msg.text && <div className={`profile-msg ${msg.ok ? "success" : "error"}`} role="status">{msg.text}</div>}

            <div className="profile-button-row">
              <GlassButton imageSrc={ProfileIcon} text={saving ? "Saving..." : "Save"} onClick={handleSave} className="wide" />
              <GlassButton imageSrc={LogoTedE} text="Cancel" onClick={() => toggleEdit(false)} className="wide" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const GlassInfoRow = ({ label, value }) => (
  <div className="info-row">
    <div className="info-label">{label}</div>
    <div className="info-value">{value || "-"}</div>
  </div>
);

const GlassInput = ({ label, value, onChange, type = "text" }) => (
  <label className="glass-label">
    {label}:
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="glass-input" />
  </label>
);

export default ProfileSidebar;
