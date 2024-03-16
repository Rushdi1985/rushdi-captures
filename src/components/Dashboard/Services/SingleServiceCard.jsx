"use client";
import ServiceCard from "@/components/Home/HomeServices/ServiceCard";
import { Button } from "@mui/material";
import { useState } from "react";
import ServiceModal from "./ServiceModal";

const SingleServiceCard = ({ data }) => {
  const [isEditModalData, setIsEditModalData] = useState(null);

  const handleData = (item) => {
    setIsEditModalData(item);
  };
  // const addNewData = () => {
  //   setIsEditModalData(true);
  // };
  return (
    <>
      {/* This components styles come from src/components/Home/HomeServices/ServiceCard  */}
      {/* <Button
        variant="contained"
        color="primary"
        sx={{ textAlign: "right" }}
        onClick={addNewData}
      >
        Add New
      </Button> */}
      <div className="home__services__container">
        <div className="home__services">
          {data?.map((item) => (
            <div key={item?._id} onClick={() => handleData(item)}>
              <ServiceCard item={item} key={item?._id} />
            </div>
          ))}
        </div>
      </div>
      <ServiceModal
        isEditModalData={isEditModalData}
        setIsEditModalData={setIsEditModalData}
      />
    </>
  );
};

export default SingleServiceCard;
