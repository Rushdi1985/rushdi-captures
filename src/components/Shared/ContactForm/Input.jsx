import "./ContactForm.css";
const Input = ({
  type,
  isTextarea = false,
  value,
  rows,
  cols,
  className,
  ...props
}) => {
  return !isTextarea ? (
    <input
      {...props}
      type={type || "text"}
      className={`input ${className ? className : ""}`}
    />
  ) : (
    <textarea
      {...props}
      type={type || "text"}
      rows={rows}
      cols={cols}
      className={`input ${className ? className : ""}`}
    />
  );
};

export default Input;
