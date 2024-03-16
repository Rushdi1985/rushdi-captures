"use client";
import { useState } from "react";
import "./ToolTip.css"; // Create a CSS file for styling

const ToolTip = ({ text, icons, href }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <a
      href={href || ""}
      className="tooltip-container"
      target="_blank"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      rel="noreferrer"
      aria-label={text}
    >
      {icons && <div className="icon">{icons}</div>}
      {showTooltip && <div className="tooltip">{text}</div>}
    </a>
  );
};

export default ToolTip;
