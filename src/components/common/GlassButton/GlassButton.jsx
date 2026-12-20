import React from "react";
import "./GlassButton.css";


/**
 * GlassButton — ปุ่มกระจกใสพร้อมไอคอนและข้อความ
 */
const GlassButton = ({ imageSrc, text, onClick, className = "" }) => (
  <button onClick={onClick} className={`glass-button ${className}`}>
    <div className="glass-content">
      <img src={imageSrc} alt={text} className="glass-img" draggable="false" />
      <span className="glass-text">{text}</span>
    </div>
  </button>
);

export default GlassButton;
