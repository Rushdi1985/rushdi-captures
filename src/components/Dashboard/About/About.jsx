/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { token } from "@/constants/getCookies";
import { isEmptyObject } from "@/libs/isEmptyObject";
import { getAbout } from "@/service/aboutService";
import { Box, Button, DialogActions, Divider, TextField } from "@mui/material";
import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";
import { SketchPicker } from "react-color";
import toast from "react-hot-toast";

const About = ({ data }) => {
  const [files, setFiles] = useState([]);

  const [editedData, setEditedData] = useState({});

  const [loading, setLoading] = useState(false);
  const { back, refresh } = useRouter();
  const [color, setColor] = useState("#a4a7b1");

  const handleChangeComplete = (e) => {
    setColor(e.hex);
  };
  useEffect(() => {
    setEditedData(data);
  }, []);

  const handleFileUpload = (acceptedFiles) => {
    setFiles(acceptedFiles);
  };

  const handleSave = async () => {
    if (isEmptyObject(editedData) && files.length === 0) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      let updateData = { ...editedData };

      if (files.length) {
        const photos = await cloudinaryUpload(files);
        updateData.photos = photos.join("");
      }

      const res = await fetch(`/api/about?id=${data?._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...updateData, color }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success("About updated successfully");
        setFiles([]);
        getAbout();
        refresh();
        // window.location.reload();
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
    <>
      <Box m={4}>
        {!files.length && editedData?.photos && (
          <OptimizeImage
            src={editedData?.photos}
            aspectRatio="16/9"
            maxWidth={"100%"}
            styles={{ maxHeight: "400px" }}
            sizes="(min-width: 1280px) 1152px, 92.08vw"
          />
        )}

        <DropZone onFileUpload={handleFileUpload} uploaded={loading} />
        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />

        <TextField
          margin="normal"
          name="text"
          label="Text"
          multiline={true}
          rows={8}
          fullWidth
          value={editedData?.text || ""}
          onChange={(e) =>
            setEditedData({ ...editedData, text: e.target.value })
          }
        />
        <SketchPicker color={color} onChangeComplete={handleChangeComplete} />
        <DialogActions>
          <Button disabled={loading} onClick={() => back()} color="primary">
            Cancel
          </Button>
          <Button
            disabled={loading}
            variant="contained"
            color="primary"
            onClick={handleSave}
          >
            update
          </Button>
        </DialogActions>
      </Box>
    </>
  );
};

export default About;
