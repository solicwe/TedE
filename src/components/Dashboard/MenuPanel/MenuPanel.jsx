import React, { useEffect, useRef, useState } from "react";
import GlassButton from "../../common/GlassButton/GlassButton.jsx";
import "./MenuPanel.css";
import iconCal from "../../../assets/Icons/Calculator.png";
import iconLead from "../../../assets/Icons/Leaderboard.png";
import iconFile from "../../../assets/Icons/Files.png";
import LogoTedE from "../../../assets/Icons/tedeLogo.png"; 

const MenuPanel = ({ onNavigate, onLogout }) => {
  const scrollRef = useRef(null);
  const [animClass, setAnimClass] = useState("active");

  const buttons = [
    { label: "Calculator", view: "calculator", image: iconCal },
    { label: "Leaderboard", view: "leaderboard", image: iconLead },
    { label: "Files", view: "files", image: iconFile },
  ];

  useEffect(() => {
    setAnimClass("active");
  }, []);

  return (
    <div className={`menu-panel-container ${animClass}`}>
      <div className="menu-panel-divider" />

      <div className="menu-panel-scroll" ref={scrollRef}>
        {buttons.map((b) => (
          <GlassButton key={b.view} imageSrc={b.image} text={b.label} onClick={() => onNavigate(b.view)}/>
        ))}
      </div>

      <div className="menu-panel-footer">
        <GlassButton imageSrc={LogoTedE} text="Logout" onClick={onLogout} className="wide"/>
      </div>
    </div>
  );
};

export default MenuPanel;