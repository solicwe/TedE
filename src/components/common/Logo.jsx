import React from "react";
import LogoTedE from "../../assets/Icons/tedeLogo.png";

// The logo sits in the middle while the box is closed, then moves up above it.
// It can be clicked only while the box is closed, to open it again.
const Logo = ({ isOpen = false, onToggleBox }) => {
  const open = () => {
    if (!isOpen) onToggleBox?.();
  };

  return (
    <div
      className={`logo ${isOpen ? "moved disabled" : ""}`}
      onClick={open}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
      role="button"
      tabIndex={isOpen ? -1 : 0}
      aria-label="Open TedE"
    >
      <img src={LogoTedE} alt="TedE" />
    </div>
  );
};

export default Logo;
