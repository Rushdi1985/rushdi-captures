"use client";
import { garamond } from "@/constants/fonts";
import { MdKeyboardArrowRight } from "react-icons/md";
import "./Button.css";

const Button = ({
  btnStyles,
  text,
  children,
  btnType,
  type = "button",
  onClick,
  className,
  disabled,
}) => {
  // const btnTypes = {
  //   white: {
  //     backgroundColor: "white",
  //     color: "black",
  //     border: "1px solid black",
  //     "&:hover": {
  //       backgroundColor: "black",
  //       color: "white",
  //     },
  //   },
  //   black: {
  //     backgroundColor: "black",
  //     color: "white",
  //     border: "1px solid white",
  //     "&:hover": {
  //       backgroundColor: "white",
  //       color: "black",
  //     },
  //   },
  // };
  return (
    <div className="btn__width">
      <div className={`btn__container ${className ? className : ""}`}>
        <button
          type={type}
          onClick={onClick}
          style={btnStyles}
          // style={btnStyles || btnTypes[btnType || "white"]}
          className={garamond.className}
          disabled={disabled}
        >
          {text || children || "View Work"}
        </button>
        <MdKeyboardArrowRight className="arrow__icon" />
      </div>
    </div>
  );
};

export default Button;
