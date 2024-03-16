"use client";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { token } from "@/constants/getCookies";
import { getStories } from "@/service/homeService";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

const EditModal = ({ open, handleClose, rowData }) => {
  const { refresh } = useRouter();
  const [editedData, setEditedData] = useState({
    _id: rowData?._id,
    title: rowData?.title,
    description1: rowData?.description1,
    description2: rowData?.description2,
    description3: rowData?.description3,
    location: rowData?.location,
    featured1: rowData?.featured1,
    featured2: rowData?.featured2,
    featured3: rowData?.featured3,
    otherPhotos: rowData?.otherPhotos,
    homeFeatured: rowData?.homeFeatured,
  });

  const [files, setFiles] = useState([]);

  const [files2, setFiles2] = useState([]);

  const [files3, setFiles3] = useState([]);

  const [othersFiles, setOthersFiles] = useState([]);

  const [loading, setLoading] = useState(false);

  const [isImageUploaded, setIsImageUploaded] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleFileUpload = (acceptedFiles) => {
    setFiles(acceptedFiles);
  };
  const handleFileUpload2 = (acceptedFiles) => {
    setFiles2(acceptedFiles);
  };
  const handleFileUpload3 = (acceptedFiles) => {
    setFiles3(acceptedFiles);
  };
  const handleFileUploadOthers = (acceptedFiles) => {
    setOthersFiles(acceptedFiles);
  };
  const handleSave = async () => {
    try {
      setLoading(true);
      if (files.length) {
        const uploadUrls = await cloudinaryUpload(files);
        editedData.featured1 = uploadUrls.join("");
      }
      if (files2.length > 0) {
        const uploadUrls2 = await cloudinaryUpload(files2);
        editedData.featured2 = uploadUrls2.join("");
      }
      if (files3.length > 0) {
        const uploadUrls3 = await cloudinaryUpload(files3);
        editedData.featured3 = uploadUrls3.join("");
      }
      if (othersFiles.length > 0) {
        const urls = await cloudinaryUpload(othersFiles);
        setEditedData((prevData) => ({
          ...prevData,
          otherPhotos: [...urls, ...(prevData?.otherPhotos || [])],
        }));
      }

      const res = await fetch(`/api/story/${editedData?._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editedData),
      });
      setIsImageUploaded(true);
      const resData = await res.json();
      if (resData.success) {
        toast.success("Story updated successfully");
        refresh();

        handleClose();
      } else {
        const error = await res.json();
        toast.error(error?.error || "Something went wrong");
        setLoading(false);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setIsImageUploaded(false);
      await getStories();
    }
  };
  const handleInitialData = useCallback(() => {
    setEditedData(rowData);
  }, [rowData]);

  useEffect(() => {
    handleInitialData();
  }, [handleInitialData]);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Dialog
      fullScreen={fullScreen}
      sx={{ zIndex: 55555555555555555n }}
      fullWidth
      open={open}
      onClose={handleClose}
    >
      <DialogTitle>Edit Story</DialogTitle>
      <DialogContent>
        {/* <DialogContentText>Edit the portfolio details:</DialogContentText> */}
        <TextField
          required
          margin="normal"
          name="title"
          label="Title"
          inputProps={{ maxLength: 50 }}
          fullWidth
          value={editedData?.title || ""}
          onChange={handleChange}
        />
        <TextField
          required
          margin="normal"
          name="description1"
          label="Description1"
          multiline
          rows={4}
          inputProps={{ maxLength: 500 }}
          fullWidth
          value={editedData?.description1 || ""}
          onChange={handleChange}
        />
        <TextField
          required
          margin="normal"
          name="location"
          label="Location"
          inputProps={{ maxLength: 100 }}
          fullWidth
          value={editedData?.location || ""}
          onChange={handleChange}
        />
        <TextField
          margin="normal"
          name="description2"
          label="Description2"
          multiline
          inputProps={{ maxLength: 800 }}
          rows={4}
          fullWidth
          value={editedData?.description2 || ""}
          onChange={handleChange}
        />
        <TextField
          margin="normal"
          name="description3"
          label="Description3"
          multiline
          rows={4}
          fullWidth
          inputProps={{ maxLength: 800 }}
          value={editedData?.description3 || ""}
          onChange={handleChange}
        />
        <Box my={2}>
          <DialogContentText mb={1}>Featured Image 1</DialogContentText>
          <FormControlLabel
            control={
              <Checkbox
                defaultValue={editedData?.homeFeatured || false}
                checked={editedData?.homeFeatured || false}
                onChange={(e) =>
                  setEditedData({
                    ...editedData,
                    homeFeatured: e.target.checked,
                  })
                }
              />
            }
            label="Set As Home Featured Now"
          />
          {!files.length && editedData?.featured1 && (
            <OptimizeImage src={editedData?.featured1} aspectRatio="16/9" />
          )}
          <DropZone
            onFileUpload={handleFileUpload}
            multiple={false}
            uploaded={isImageUploaded}
          />
          <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        </Box>
        <Box my={2}>
          <DialogContentText mb={1}>Featured Image 2</DialogContentText>
          {!files2.length && editedData?.featured2 && (
            <OptimizeImage src={editedData?.featured2} aspectRatio="16/9" />
          )}

          <DropZone
            onFileUpload={handleFileUpload2}
            multiple={false}
            uploaded={isImageUploaded}
          />
          <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        </Box>
        <Box my={2}>
          <DialogContentText mb={1}>Featured Image 3</DialogContentText>
          {!files3.length && editedData?.featured3 && (
            <OptimizeImage src={editedData?.featured3} aspectRatio="16/9" />
          )}
          <DropZone
            onFileUpload={handleFileUpload3}
            multiple={false}
            uploaded={isImageUploaded}
          />
        </Box>
        <Box my={2}>
          <DialogContentText mb={1}>Others</DialogContentText>

          <DropZone
            onFileUpload={handleFileUploadOthers}
            multiple={true}
            uploaded={isImageUploaded}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button disabled={loading} onClick={handleClose} color="primary">
          Cancel
        </Button>
        <Button disabled={loading} onClick={handleSave} color="primary">
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditModal;
