import EditBtn from "../Button/EditBtn";
import "./Modal.css";

const Modal = ({ children, isHidden, setIsHidden }) => {
  let open = isHidden ? "open" : "";
  return (
    <>
      <div className={"overlay " + open}></div>
      <div className={"modal-content " + open}>
        <h2>Modal</h2>
        {children}
        <EditBtn onClick={() => setIsHidden(false)}>Close</EditBtn>
      </div>
    </>
  );
};

export default Modal;
