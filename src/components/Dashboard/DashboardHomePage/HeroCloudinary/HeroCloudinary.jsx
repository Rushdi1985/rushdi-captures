"use client";

// import Button from "@/components/Shared/Button/Button";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { authHeaders } from "@/constants/getCookies";
import { getHeroImage } from "@/service/homeService";
import { Button } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import "./HeroCloudinary.css";
const HeroCloudinary = ({ data }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const { refresh } = useRouter();

  const handleFileUpload = (acceptedFiles) => {
    setFiles(acceptedFiles);
  };
  const handleImageUpload = async () => {
    if (files?.length < 1) return;
    setLoading(true);

    const imageUrls = await cloudinaryUpload(files);

    try {
      const response = await fetch("/api/home/hero/img", {
        body: JSON.stringify({ photos: imageUrls.join("") }),
        method: "PATCH",
        headers: authHeaders,
      });
      if (response.ok) {
        toast.success("Image uploaded successfully");
        getHeroImage();
        setFiles([]);
        refresh();
      } else {
        const error = await response.json();
        toast.error(error?.error || "Something went wrong");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero__cloudinary">
      <DropZone onFileUpload={handleFileUpload} uploaded={loading} />
      {files?.length > 0 && (
        <Button
          disabled={loading}
          variant="contained"
          onClick={handleImageUpload}
          sx={{ mt: 1, width: "fit-content" }}
        >
          {loading ? "Uploading..." : "Upload"}
        </Button>
      )}
    </div>
  );
};

export default HeroCloudinary;

// <Button
//   className={"upload__btn"}
//   onClick={handleImageUpload}
//   text={"Upload"}
// />
