"use client";

import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { authHeaders } from "@/constants/getCookies";
import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import "./HeroCloudinary.css";

const defaultHero = {
  title: "",
  subtitle: "",
  ctaText: "View More",
  ctaLink: "/#gallery",
  photos: [],
};

const HeroCloudinary = ({ data }) => {
  const router = useRouter();
  const currentHero = useMemo(() => data?.image ?? null, [data]);

  const [formState, setFormState] = useState({
    ...defaultHero,
    ...currentHero,
  });
  const [files, setFiles] = useState([]);
  const [resetCounter, setResetCounter] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFormState({
      ...defaultHero,
      ...currentHero,
      photos: currentHero?.photos ?? [],
    });
  }, [currentHero]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileUpload = (acceptedFiles) => {
    setFiles(acceptedFiles);
  };

  const handleRemoveExistingPhoto = (photoUrl) => {
    setFormState((prev) => ({
      ...prev,
      photos: prev.photos.filter((photo) => photo !== photoUrl),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formState.photos.length && !files.length) {
      toast.error("Please provide at least one hero image.");
      return;
    }

    setLoading(true);
    try {
      let mergedPhotos = [...formState.photos];

      if (files.length) {
        const uploadedUrls = await cloudinaryUpload(files);
        mergedPhotos = [...mergedPhotos, ...uploadedUrls];
      }

      const uniquePhotos = Array.from(
        new Set(mergedPhotos.filter((photo) => !!photo))
      );

      const payload = {
        _id: currentHero?._id,
        title: formState.title,
        subtitle: formState.subtitle,
        ctaText: formState.ctaText,
        ctaLink: formState.ctaLink,
        photos: uniquePhotos,
      };

      const response = await fetch("/api/home/hero/img", {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        const message = result?.error || result?.message || "Update failed";
        throw new Error(message);
      }

      toast.success("Hero content updated successfully.");
      setFiles([]);
      setResetCounter((value) => value + 1);
      setFormState((prev) => ({
        ...prev,
        photos: uniquePhotos,
      }));
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="hero__cloudinary" onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <TextField
          label="Headline"
          name="title"
          value={formState.title}
          onChange={handleInputChange}
          fullWidth
        />
        <TextField
          label="Subheading"
          name="subtitle"
          value={formState.subtitle}
          onChange={handleInputChange}
          fullWidth
        />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="CTA Text"
            name="ctaText"
            value={formState.ctaText}
            onChange={handleInputChange}
            fullWidth
          />
          <TextField
            label="CTA Link"
            name="ctaLink"
            value={formState.ctaLink}
            onChange={handleInputChange}
            fullWidth
          />
        </Stack>
        <Typography variant="subtitle1" fontWeight={600}>
          Existing Images
        </Typography>
        <Stack
          direction="row"
          spacing={2}
          flexWrap="wrap"
          useFlexGap
          sx={{ width: "100%" }}
        >
          {formState.photos?.map((photo) => (
            <Box
              key={photo}
              sx={{
                position: "relative",
                maxWidth: 260,
                width: "100%",
              }}
            >
              <OptimizeImage
                src={photo}
                aspectRatio="16/9"
                maxWidth="100%"
                relativeClass="dashboard_hero_img"
              />
              <Button
                variant="outlined"
                color="error"
                size="small"
                sx={{ mt: 1 }}
                onClick={() => handleRemoveExistingPhoto(photo)}
              >
                Remove
              </Button>
            </Box>
          ))}
          {!formState.photos?.length && (
            <Typography color="text.secondary">
              No images selected yet.
            </Typography>
          )}
        </Stack>
        <Typography variant="subtitle1" fontWeight={600}>
          Add New Images
        </Typography>
        <DropZone
          onFileUpload={handleFileUpload}
          multiple
          uploaded={resetCounter}
        />
        <Stack direction="row" spacing={2}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{ width: "fit-content" }}
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
};

export default HeroCloudinary;
