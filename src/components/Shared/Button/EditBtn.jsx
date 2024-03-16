import "./EditBtn.css";
const EditBtn = ({ children, className, ...props }) => {
  return (
    <button
      {...props}
      className={className ? "edit__btn " + className : "edit__btn"}
    >
      {children}
    </button>
  );
};

export default EditBtn;
