"use client";
import Button from "@/components/Shared/Button/Button";
import Modal from "@/components/Shared/Modal/Modal";
import { useState } from "react";

const AddPortfolio = () => {
  const [isHidden, setIsHidden] = useState(false);
  //   const
  return (
    <div>
      <Button onClick={() => setIsHidden(true)} btnType={"black"} type="submit">
        Add New
      </Button>
      <Modal isHidden={isHidden} setIsHidden={setIsHidden}>
        <h2> Modal</h2>
      </Modal>
    </div>
  );
};

export default AddPortfolio;
