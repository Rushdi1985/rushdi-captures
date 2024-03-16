"use client";
import Cloudinary from "@/components/Shared/Cloudinary/Cloudinary";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { authHeaders } from "@/constants/getCookies";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const {
  Dialog,
  DialogActions,
  Button,
  DialogContent,
  DialogTitle,
  TextField,
  Divider,
  DialogContentText,
  Box,
} = require("@mui/material");
const ServiceModal = ({ isEditModalData, setIsEditModalData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [iconFiles, setIconFiles] = useState([]);
  const [uploadIconImageUrls, setUploadIconImageUrls] = useState([]);

  const [files, setFiles] = useState([]);
  const [uploadImageUrls, setUploadImageUrls] = useState([]);

  const [files2, setFiles2] = useState([]);
  const [uploadedImageUrls2, setUploadedImageUrls2] = useState([]);

  const [banner, setBanner] = useState([]);
  const [bannerImageUrls, setBannerImageUrls] = useState([]);

  const [editedData, setEditedData] = useState({});

  const { refresh } = useRouter();

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));

  useEffect(() => {
    isEditModalData && setEditedData(isEditModalData);
  }, [isEditModalData]);

  useEffect(() => {
    if (isEditModalData) {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
  }, [isEditModalData]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const [loading, setLoading] = useState(false);

  const handleInputChange = (value, index) => {
    const updatedFields = [...editedData?.serviceItems];
    updatedFields[index] = value;
    setEditedData({ ...editedData, ["serviceItems"]: updatedFields });
  };

  const handleAddField = () => {
    setEditedData({
      ...editedData,
      ["serviceItems"]: [...editedData.serviceItems, ""],
    });
  };

  const handleRemoveField = (index) => {
    const updatedFields = [...editedData?.serviceItems];
    updatedFields.splice(index, 1);
    setEditedData({ ...editedData, ["serviceItems"]: updatedFields });
  };
  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/services/${editedData?._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success("Service deleted successfully");
        setIsEditModalData(null);
        refresh();
      } else {
        toast.error(resData.error ? resData.error : "Something went wrong");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    if (uploadIconImageUrls) {
      editedData.img = uploadIconImageUrls.join("");
    }
    if (uploadImageUrls.length > 0) {
      editedData.featured1 = uploadImageUrls.join("");
    }
    if (uploadedImageUrls2.length > 0) {
      editedData.featured2 = uploadedImageUrls2.join("");
    }
    if (bannerImageUrls.length > 0) {
      editedData.banner = bannerImageUrls.join("");
    }
    try {
      const res = await fetch(`/api/services?id=${editedData?._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(editedData),
      });
      const resData = await res.json();

      if (resData.success) {
        toast.success("Portfolio updated successfully");

        setIsEditModalData(null);
        setEditedData(null);
        setUploadIconImageUrls([]);
        setUploadImageUrls([]);
        setUploadedImageUrls2([]);
        setBannerImageUrls([]);

        refresh();
        // handleClose();
      } else {
        toast.error(resData.error ? resData.error : "Something went wrong");
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      fullScreen={fullScreen}
      sx={{ zIndex: 55555555555555555n }}
      fullWidth
      open={isModalOpen}
      onClose={() => setIsEditModalData(null)}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        Edit Service{" "}
        <Button
          disabled={loading}
          variant="outlined"
          color="error"
          size="small"
          onClick={() => {
            handleDelete();
          }}
        >
          Delete
        </Button>
      </DialogTitle>
      <DialogContent>
        <DialogContentText mb={1}>Service Icons</DialogContentText>
        {!uploadIconImageUrls.length && editedData?.img && (
          <Image
            src={editedData?.img}
            width={50}
            height={50}
            alt=" Portfolio"
          />
        )}
        <Cloudinary
          allowMultiple={false}
          setUploadedImageUrls={setUploadIconImageUrls}
          files={iconFiles}
          setFiles={setIconFiles}
        />
        <TextField
          margin="normal"
          name="title"
          label="Title"
          fullWidth
          value={editedData?.title || ""}
          onChange={handleChange}
        />
        <TextField
          margin="normal"
          name="price"
          label="Pricing"
          fullWidth
          value={editedData?.price || ""}
          onChange={handleChange}
        />
        <TextField
          margin="normal"
          name="description"
          label="Description"
          multiline
          rows={4}
          fullWidth
          value={editedData?.description || ""}
          onChange={handleChange}
        />
        <Box my={2}>
          <DialogContentText mb={1}>Featured Image 1</DialogContentText>

          {!uploadImageUrls.length && editedData?.featured1 && (
            <OptimizeImage src={editedData?.featured1} aspectRatio="16/9" />
          )}
          <Cloudinary
            allowMultiple={false}
            setUploadedImageUrls={setUploadImageUrls}
            files={files}
            setFiles={setFiles}
          />
          <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        </Box>
        <Box my={2}>
          <DialogContentText mb={1}>Featured Image 2</DialogContentText>
          {!uploadedImageUrls2.length && editedData?.featured2 && (
            <OptimizeImage src={editedData?.featured2} aspectRatio="16/9" />
          )}

          <Cloudinary
            allowMultiple={false}
            setUploadedImageUrls={setUploadedImageUrls2}
            files={files2}
            setFiles={setFiles2}
          />
          <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        </Box>
        <Box my={2}>
          <TextField
            margin="normal"
            name="bannerTitle"
            label="Banner Title"
            fullWidth
            value={editedData?.bannerTitle || ""}
            onChange={handleChange}
          />
          <DialogContentText mb={1}>Banner</DialogContentText>
          {!bannerImageUrls.length && editedData?.banner && (
            <OptimizeImage src={editedData?.banner} aspectRatio="16/9" />
          )}
          <Cloudinary
            allowMultiple={false}
            setUploadedImageUrls={setBannerImageUrls}
            files={banner}
            setFiles={setBanner}
          />
        </Box>
        <div>
          {editedData?.serviceItems?.map((value, index) => (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
              key={index}
            >
              <TextField
                fullWidth
                margin="normal"
                size="medium"
                onChange={(e) => handleInputChange(e.target.value, index)}
                value={value}
              />
              <Button
                variant="outlined"
                size="small"
                color="error"
                onClick={() => handleRemoveField(index)}
              >
                Remove
              </Button>
            </Box>
          ))}
          <Button variant="outlined" size="small" onClick={handleAddField}>
            Add Input Field
          </Button>
        </div>
      </DialogContent>
      <DialogActions>
        <Button
          disabled={loading}
          onClick={() => setIsEditModalData(null)}
          color="primary"
        >
          Cancel
        </Button>
        <Button disabled={loading} onClick={handleSave} color="primary">
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ServiceModal;
