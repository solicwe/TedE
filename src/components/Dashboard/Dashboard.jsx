import React from "react";
import ProfileSidebar from "./Profile/ProfileSidebar";
import iconCal from "../../assets/Icons/Calculator.png";
import iconLead from "../../assets/Icons/Leaderboard.png";
import iconFile from "../../assets/Icons/Files.png";

// Same frame, title, cards and buttons as the other screens.
const MENU = [
  { view: "calculator", icon: iconCal, title: "คำนวณเกรด", text: "คำนวณ GPA รายเทอม และดู GPAX รวม" },
  { view: "leaderboard", icon: iconLead, title: "Leaderboard", text: "อันดับ GPAX แบบไม่แสดงชื่อ" },
  { view: "files", icon: iconFile, title: "ผลการเรียนรายเทอม", text: "ทุกวิชาที่บันทึก แยกตามปีและเทอม" },
];

const Dashboard = ({ user, onLogout, onNavigate, onUpdate }) => (
  <div className="calculator-panel-container">
    <h2 className="calculator-title">หน้าหลัก</h2>
    <p className="gpa-subtitle">สวัสดี {user?.FirstName_TH || user?.DisplayName}, เลือกสิ่งที่ต้องการทำ</p>
    <div className="calculator-divider" />

    <div className="calculator-scroll">
      <div className="dash-grid">
        <ProfileSidebar user={user} onUpdate={onUpdate} />
        <nav className="dash-menu" aria-label="เมนู">
          {MENU.map((m) => (
            <button key={m.view} type="button" className="calculator-card dash-item" onClick={() => onNavigate(m.view)}>
              <img src={m.icon} alt="" />
              <span>
                <strong>{m.title}</strong>
                <small>{m.text}</small>
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>

    <button className="red-btn" onClick={onLogout}>ออกจากระบบ</button>
  </div>
);

export default Dashboard;
