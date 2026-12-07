import React from "react";

const Button = (props) => {
  return (
    <button
      type={props.type || "button"}
      className={props.value === "Search" ? "button search" : "button"}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {props.value}
    </button>
  );
};

export default Button;
