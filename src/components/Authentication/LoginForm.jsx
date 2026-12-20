import React, { useState } from "react";
import { login, resetDemo } from "../../data/store.js";
import { DEMO_LOGIN } from "../../data/seed.js";
import "./Auth.css";

export default function LoginForm({ onLogin, onSignUpLink }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e?.preventDefault();
    setMsg("");
    setBusy(true);
    try {
      onLogin(await login(username, password));
    } catch (err) {
      setMsg(err.message || "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  const useDemo = () => {
    setUsername(DEMO_LOGIN.username);
    setPassword(DEMO_LOGIN.password);
    setMsg("");
  };

  const reset = () => {
    resetDemo();
    setMsg("ล้างข้อมูลแล้ว กลับเป็นข้อมูลตัวอย่างเริ่มต้น");
  };

  return (
    <div className="scroll-wrap">
      <form className="form-wrap" onSubmit={submit}>
        <h2>เข้าสู่ระบบ</h2>

        <div className="demo-note">
          <p>
            เดโม: ข้อมูลทั้งหมดเป็นข้อมูลตัวอย่าง เก็บไว้ในเบราว์เซอร์นี้เท่านั้น
          </p>
          <p>
            บัญชีตัวอย่าง <strong>{DEMO_LOGIN.username}</strong> / <strong>{DEMO_LOGIN.password}</strong>
          </p>
          <button type="button" className="ghost-btn" onClick={useDemo}>
            ใช้บัญชีตัวอย่าง
          </button>
        </div>

        <label htmlFor="login-user">ชื่อผู้ใช้</label>
        <input id="login-user" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />

        <label htmlFor="login-pass">รหัสผ่าน</label>
        <input id="login-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {msg && <p className="form-msg" role="alert">{msg}</p>}

        <button className="primary-btn" type="submit" disabled={busy}>
          {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </button>

        <button type="button" className="link" onClick={onSignUpLink}>
          สมัครสมาชิก
        </button>
        <button type="button" className="link small" onClick={reset}>
          ล้างข้อมูลเดโม
        </button>
      </form>
    </div>
  );
}
