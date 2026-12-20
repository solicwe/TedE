import React from "react";
import ProfileSidebar from "./Profile/ProfileSidebar";
import MenuPanel from "./MenuPanel/MenuPanel";
import "./Dashboard.css";

const Dashboard = ({ user, onLogout, onNavigate, onUpdate }) => {
  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-inner">
        {/* ซ้าย: โปรไฟล์ */}
        <div className="dashboard-left">
          <ProfileSidebar user={user} onUpdate={onUpdate} />
        </div>

        {/* ขวา: ปุ่มเมนู */}
        <div className="dashboard-right">
          <MenuPanel onNavigate={onNavigate} onLogout={onLogout} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
