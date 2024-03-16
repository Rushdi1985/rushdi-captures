"use client";

import Title from "@/components/Shared/Title/Title";
import { postStory } from "@/service/homeService";

import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import FullScreenLoading from "@/components/Shared/Loader/FullScreenLoading";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  TextField,
} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import "./AddStories.css";
const AddPortfolioPage = () => {
  const [values, setValues] = useState({
    title: "",
    description1: "",
    description2: "",
    description3: "",
    location: "",
  });

  const [files, setFiles] = useState([]);

  const [files2, setFiles2] = useState([]);

  const [files3, setFiles3] = useState([]);

  const [othersFiles, setOthersFiles] = useState([]);

  const [loading, setLoading] = useState(false);

  const [isUploaded, setIsUploaded] = useState(false);

  const [isFeatured, setIsFeatured] = useState(false);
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
  const resetForm = () => {
    setValues({
      title: "",
      description1: "",
      description2: "",
      description3: "",
      location: "",
    });
    setFiles([]);

    setFiles2([]);

    setFiles3([]);

    setOthersFiles([]);

    setIsFeatured(false);
  };
  const { push, refresh } = useRouter();
  // const { refresh } = useDashboardContext();
  const handleUpload = async () => {
    if (
      !values.title ||
      !values.description1 ||
      !values.location?.length > 1 ||
      !files ||
      !files2 ||
      !files3
    )
      return;

    try {
      setLoading(true);
      let uploadUrls = {};
      if (files.length) {
        const upload1 = await cloudinaryUpload(files);
        uploadUrls.upload1 = upload1;
      }
      if (files2.length) {
        const upload2 = await cloudinaryUpload(files2);
        uploadUrls.upload2 = upload2;
      }
      if (files3.length) {
        const upload3 = await cloudinaryUpload(files3);
        uploadUrls.upload3 = upload3;
      }

      let othersImageUrls;
      if (othersFiles.length > 0) {
        const urls = await cloudinaryUpload(othersFiles);
        othersImageUrls = urls;
      }

      const data = {
        title: values.title,
        description1: values.description1,
        description2: values.description2,
        description3: values.description3,
        location: values.location,
        featured1: uploadUrls?.upload1.join(""),
        featured2: uploadUrls?.upload2.join(""),
        featured3: uploadUrls?.upload3.join(""),
        otherPhotos: othersImageUrls,
        homeFeatured: isFeatured,
      };

      const result = await postStory(data);

      if (result.success) {
        toast.success("Story added successfully");
        resetForm();
        setIsUploaded(true);
        refresh("/dashboard/stories");
        push("/dashboard/stories");
      } else {
        const error = await res.json();
        toast.error(error?.error || "Something went wrong");
      }
    } catch (error) {
      console.log({ error });
      toast.error(error?.error || "Something went wrong");
    } finally {
      setIsUploaded(false);
      setLoading(false);
    }
  };

  if (loading) return <FullScreenLoading message="Adding...." />;

  return (
    <section className="add__portfolio__page">
      <Title
        ish1={true}
        text={"Add Your New Story"}
        className="add__portfolio__page__title"
      />

      <Divider variant="middle" sx={{ mt: 2, borderStyle: "dashed" }} />
      <form style={{ textAlign: "center" }}>
        {/* <input type="text" placeholder="Title" /> */}
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          required
          fullWidth
          label="Title"
          variant="outlined"
          value={values.title}
          inputProps={{ maxLength: 50 }}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          required
          fullWidth
          label="Description1"
          variant="outlined"
          multiline
          value={values.description1}
          inputProps={{ maxLength: 500 }}
          onChange={(e) =>
            setValues({ ...values, description1: e.target.value })
          }
          rows={4}
        />
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          required
          fullWidth
          label="Location"
          variant="outlined"
          value={values.location}
          inputProps={{ maxLength: 100 }}
          onChange={(e) => setValues({ ...values, location: e.target.value })}
          multiline
        />
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          fullWidth
          label="Description2 "
          variant="outlined"
          multiline
          value={values.description2}
          inputProps={{ maxLength: 800 }}
          onChange={(e) =>
            setValues({ ...values, description2: e.target.value })
          }
          rows={4}
        />
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          fullWidth
          label="Description3"
          variant="outlined"
          multiline
          value={values.description3}
          inputProps={{ maxLength: 800 }}
          onChange={(e) =>
            setValues({ ...values, description3: e.target.value })
          }
          rows={4}
        />
        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        <Tooltip
          title={<h3>It will be added to Story Featured Image</h3>}
          arrow
          placement="top"
        >
          <Box sx={{ textAlign: "center" }}>
            <Title text={"Featured Image 1*"} />
            <FormControlLabel
              control={
                <Checkbox
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
              }
              label="Set As Home Featured Now"
            />
          </Box>
        </Tooltip>

        <DropZone onFileUpload={handleFileUpload} uploaded={isUploaded} />
        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />

        <Tooltip
          title={<h3>It will be added to Story Secondary Featured Image</h3>}
          arrow
          placement="top"
        >
          <Box>
            <Title text={"Featured Image 2*"} />
          </Box>
        </Tooltip>

        <DropZone onFileUpload={handleFileUpload2} uploaded={isUploaded} />
        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />

        <Tooltip
          sx={{ fontSize: "18px" }}
          title={<h3>It will be added to Story Secondary Featured Image</h3>}
          arrow
          placement="top"
        >
          <Box>
            <Title text={"Featured Image 3*"} />
          </Box>
        </Tooltip>

        <DropZone onFileUpload={handleFileUpload3} uploaded={isUploaded} />
        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />
        <Title text={"Other Photos (optional)"} />

        <DropZone
          onFileUpload={handleFileUploadOthers}
          multiple={true}
          uploaded={isUploaded}
        />
        <Button
          variant="contained"
          color="success"
          size="large"
          sx={{ mt: 2 }}
          disabled={
            !values.title ||
            !values.description1 ||
            !values.location ||
            !files.length ||
            !files2.length ||
            !files3.length ||
            loading
          }
          onClick={handleUpload}
        >
          {loading ? "Uploading..." : "Upload"}
        </Button>
      </form>
    </section>
  );
};

export default AddPortfolioPage;
