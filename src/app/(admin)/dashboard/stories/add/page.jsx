"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { authHeaders } from "@/constants/getCookies";
import { postStory } from "@/service/homeService";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowLeft, LuSparkles, LuTrash2, LuUpload } from "react-icons/lu";
import "./AddStories.css";

const INITIAL_STORY = {
  title: "",
  description1: "",
  description2: "",
  description3: "",
  location: "",
  category: "other",
  homeFeatured: false,
};

const INITIAL_UPLOADS = {
  featured1: [],
  featured2: [],
  featured3: [],
  others: [],
};

const INITIAL_EXISTING_IMAGES = {
  featured1: "",
  featured2: "",
  featured3: "",
  others: [],
};

const AddStoryPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get("edit");

  const [story, setStory] = useState(INITIAL_STORY);
  const [storyId, setStoryId] = useState(null);
  const [uploads, setUploads] = useState(INITIAL_UPLOADS);
  const [existingImages, setExistingImages] = useState(INITIAL_EXISTING_IMAGES);
  const [originalStory, setOriginalStory] = useState(null);
  const [resetToken, setResetToken] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [initialError, setInitialError] = useState(null);

  const isEditing = Boolean(editSlug && storyId);

  useEffect(() => {
    if (!editSlug) {
      setStory(INITIAL_STORY);
      setUploads(INITIAL_UPLOADS);
      setExistingImages(INITIAL_EXISTING_IMAGES);
      setOriginalStory(null);
      setStoryId(null);
      setInitialError(null);
      return;
    }

    const loadStory = async () => {
      try {
        setInitialLoading(true);
        setInitialError(null);
        const response = await fetch(`/api/story/${editSlug}`, {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result?.success || !result?.data) {
          throw new Error(result?.error || "Unable to load story");
        }

        const data = result.data;
        const formData = {
          title: data.title || "",
          description1: data.description1 || "",
          description2: data.description2 || "",
          description3: data.description3 || "",
          location: data.location || "",
          category: data.category || "other",
          homeFeatured: !!data.homeFeatured,
        };
        const imagesData = {
          featured1: data.featured1 || "",
          featured2: data.featured2 || "",
          featured3: data.featured3 || "",
          others: Array.isArray(data.otherPhotos) ? data.otherPhotos : [],
        };

        setStory(formData);
        setExistingImages(imagesData);
        setUploads(INITIAL_UPLOADS);
        setResetToken((value) => value + 1);
        setStoryId(data._id);
        setOriginalStory({ form: formData, images: imagesData, id: data._id });
      } catch (error) {
        setInitialError(error.message || "Unable to load story");
      } finally {
        setInitialLoading(false);
      }
    };

    loadStory();
  }, [editSlug]);

  const updateStory = (field) => (event) => {
    const value =
      field === "homeFeatured" ? event.target.checked : event.target.value;
    setStory((prev) => ({ ...prev, [field]: value }));
  };

  const updateUploads = (field) => (files) => {
    setUploads((prev) => ({ ...prev, [field]: files }));
  };

  const handleRemoveExisting = (field, value) => {
    setExistingImages((prev) => {
      if (field === "others") {
        return {
          ...prev,
          others: prev.others.filter((image) => image !== value),
        };
      }

      return {
        ...prev,
        [field]: "",
      };
    });
  };

  const resetForm = () => {
    if (isEditing && originalStory) {
      setStory(originalStory.form);
      setExistingImages(originalStory.images);
      setUploads(INITIAL_UPLOADS);
      setResetToken((value) => value + 1);
      return;
    }

    setStory(INITIAL_STORY);
    setUploads(INITIAL_UPLOADS);
    setExistingImages(INITIAL_EXISTING_IMAGES);
    setResetToken((value) => value + 1);
  };

  const hasPrimary = Boolean(existingImages.featured1) || uploads.featured1.length > 0;
  const hasSecondary = Boolean(existingImages.featured2) || uploads.featured2.length > 0;
  const hasTertiary = Boolean(existingImages.featured3) || uploads.featured3.length > 0;

  const isDisabled = useMemo(() => {
    return (
      submitting ||
      !story.title.trim() ||
      !story.description1.trim() ||
      !story.location.trim() ||
      !hasPrimary ||
      !hasSecondary ||
      !hasTertiary
    );
  }, [
    submitting,
    story.title,
    story.description1,
    story.location,
    hasPrimary,
    hasSecondary,
    hasTertiary,
  ]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isDisabled) return;

    try {
      setSubmitting(true);

      let featured1 = existingImages.featured1;
      let featured2 = existingImages.featured2;
      let featured3 = existingImages.featured3;
      let otherPhotos = [...existingImages.others];

      if (uploads.featured1.length) {
        const uploaded = await cloudinaryUpload(uploads.featured1);
        if (uploaded?.[0]) {
          featured1 = uploaded[0];
        }
      }

      if (uploads.featured2.length) {
        const uploaded = await cloudinaryUpload(uploads.featured2);
        if (uploaded?.[0]) {
          featured2 = uploaded[0];
        }
      }

      if (uploads.featured3.length) {
        const uploaded = await cloudinaryUpload(uploads.featured3);
        if (uploaded?.[0]) {
          featured3 = uploaded[0];
        }
      }

      if (uploads.others.length) {
        const uploadedOthers = await cloudinaryUpload(uploads.others);
        otherPhotos = otherPhotos.concat(uploadedOthers);
      }

      const payload = {
        title: story.title,
        description1: story.description1,
        description2: story.description2,
        description3: story.description3,
        location: story.location,
        category: story.category,
        featured1,
        featured2,
        featured3,
        otherPhotos,
        homeFeatured: story.homeFeatured,
      };

      if (isEditing) {
        const response = await fetch(`/api/story/${storyId}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(result?.error || "Unable to update story");
        }

        toast.success("Story updated");
      } else {
        const result = await postStory(payload);

        if (!result?.success) {
          throw new Error(result?.error || "Unable to publish story");
        }

        toast.success("Story published");
      }

      router.push("/dashboard/stories");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (editSlug && initialLoading) {
    return (
      <Container sx={{ py: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (editSlug && initialError) {
    return (
      <Container sx={{ py: 6 }}>
        <Paper
          sx={{
            p: 4,
            borderRadius: 4,
            border: "1px solid rgba(148,163,184,0.25)",
            boxShadow: "0 24px 42px rgba(15, 23, 42, 0.08)",
          }}
        >
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={600}>
              Unable to load story
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {initialError}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<LuArrowLeft />}
                sx={{ textTransform: "none", borderRadius: 999 }}
                onClick={() => router.push("/dashboard/stories")}
              >
                Back to stories
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title={isEditing ? "Edit story" : "Craft a new story"}
        subtitle={
          isEditing
            ? "Update this story’s narrative and imagery. Featured stories appear on the homepage."
            : "Pair prose with striking imagery to build a compelling narrative. Spotlight the story on the homepage when you want it to shine."
        }
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<LuArrowLeft />}
              size="large"
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
              onClick={() => router.back()}
            >
              Back
            </Button>
            <Button
              variant="contained"
              startIcon={<LuSparkles />}
              size="large"
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
              onClick={handleSubmit}
              disabled={isDisabled}
            >
              {isEditing ? "Save changes" : "Publish story"}
            </Button>
          </Stack>
        }
      />

      <Paper
        component="form"
        onSubmit={handleSubmit}
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          border: "1px solid rgba(148,163,184,0.25)",
          boxShadow: "0 24px 42px rgba(15, 23, 42, 0.12)",
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.94), rgba(248,250,252,0.96))",
        }}
      >
        <Stack spacing={4}>
          <StoryDetails story={story} onChange={updateStory} />
          <StoryImageUploads
            uploads={uploads}
            onUploadChange={updateUploads}
            resetToken={resetToken}
            existingImages={existingImages}
            onRemoveExisting={handleRemoveExisting}
            homeFeatured={story.homeFeatured}
            onFeaturedToggle={updateStory("homeFeatured")}
          />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="flex-end"
          >
            <Button
              type="button"
              onClick={resetForm}
              size="large"
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
            >
              {isEditing ? "Reset changes" : "Reset"}
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<LuUpload />}
              size="large"
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
              disabled={isDisabled}
            >
              {isEditing
                ? submitting
                  ? "Saving..."
                  : "Save changes"
                : submitting
                ? "Publishing..."
                : "Publish story"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
};

const StoryDetails = ({ story, onChange }) => (
  <Box>
    <Typography variant="h6" fontWeight={600} gutterBottom>
      Story content
    </Typography>
    <Typography variant="body2" color="text.secondary" mb={3}>
      These fields populate the story detail page. Keep copy vivid yet concise
      to guide readers through the experience.
    </Typography>
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <TextField
          label="Story title"
          required
          fullWidth
          value={story.title}
          onChange={onChange("title")}
          helperText={`Max 50 characters (${story.title.length}/50)`}
          inputProps={{ maxLength: 50 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Location"
          required
          fullWidth
          value={story.location}
          onChange={onChange("location")}
          helperText={`Max 100 characters (${story.location.length}/100)`}
          inputProps={{ maxLength: 100 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <FormControl fullWidth>
          <InputLabel id="story-category-label">Category</InputLabel>
          <Select
            labelId="story-category-label"
            label="Category"
            value={story.category || "other"}
            onChange={onChange("category")}
          >
            <MenuItem value="wedding">Wedding</MenuItem>
            <MenuItem value="portraits">Portraits &amp; Families</MenuItem>
            <MenuItem value="events">Events &amp; Concert</MenuItem>
            <MenuItem value="landscape">Nature &amp; Landscape</MenuItem>
            <MenuItem value="documentary">Documentary</MenuItem>
            <MenuItem value="strangers">Strangers</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12}>
        <TextField
          label="Headline description"
          required
          fullWidth
          multiline
          minRows={4}
          value={story.description1}
          onChange={onChange("description1")}
          helperText={`50 – 500 characters (${story.description1.length}/500)`}
          inputProps={{ minLength: 50, maxLength: 500 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Supporting copy"
          fullWidth
          multiline
          minRows={4}
          value={story.description2}
          onChange={onChange("description2")}
          helperText={`Up to 800 characters (${story.description2.length}/800)`}
          inputProps={{ maxLength: 800 }}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <TextField
          label="Additional notes"
          fullWidth
          multiline
          minRows={4}
          value={story.description3}
          onChange={onChange("description3")}
          helperText={`Up to 800 characters (${story.description3.length}/800)`}
          inputProps={{ maxLength: 800 }}
        />
      </Grid>
    </Grid>
  </Box>
);

const StoryImageUploads = ({
  uploads,
  onUploadChange,
  resetToken,
  existingImages,
  onRemoveExisting,
  homeFeatured,
  onFeaturedToggle,
}) => {
  const sections = [
    {
      key: "featured1",
      title: "Primary feature image",
      description:
        "Appears as the hero image. Pick a high-impact landscape shot.",
      required: true,
    },
    {
      key: "featured2",
      title: "Secondary feature image",
      description:
        "Displayed throughout the story to keep the narrative flowing.",
      required: true,
    },
    {
      key: "featured3",
      title: "Tertiary feature image",
      description:
        "Adds variety to the layout and supports the storytelling arc.",
      required: true,
    },
  ];

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        mb={3}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Visual narrative
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload feature images that bring the story to life. We recommend
            16:9 or 4:5 ratios for best results.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Switch checked={homeFeatured} onChange={onFeaturedToggle} />
          <Typography variant="body2">
            Feature this story on the homepage
          </Typography>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        {sections.map((section) => (
          <Grid item xs={12} md={4} key={section.key}>
            <UploadPanel
              title={section.title}
              description={section.description}
              required={section.required}
              files={uploads[section.key]}
              onFilesChange={onUploadChange(section.key)}
              resetToken={resetToken}
              existingImage={existingImages[section.key]}
              onRemoveExisting={() => onRemoveExisting(section.key)}
            />
          </Grid>
        ))}
        <Grid item xs={12}>
          <UploadPanel
            title="Supporting gallery (optional)"
            description="Add extra images to enrich the story gallery."
            files={uploads.others}
            onFilesChange={onUploadChange("others")}
            resetToken={resetToken}
            multiple
          />
        </Grid>
        {existingImages.others.length > 0 && (
          <Grid item xs={12}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: "1px dashed rgba(148,163,184,0.35)",
                background: "rgba(248,250,252,0.55)",
              }}
            >
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Existing gallery
              </Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {existingImages.others.map((image) => (
                  <ExistingOther
                    key={image}
                    image={image}
                    onRemove={() => onRemoveExisting("others", image)}
                  />
                ))}
              </Stack>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

const UploadPanel = ({
  title,
  description,
  files,
  onFilesChange,
  resetToken,
  required,
  multiple,
  existingImage,
  onRemoveExisting,
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: 3,
      height: "100%",
      border: "1px dashed rgba(148,163,184,0.35)",
      background: "rgba(248,250,252,0.55)",
    }}
  >
    <Stack spacing={2}>
      <Box>
        <Typography variant="subtitle1" fontWeight={600}>
          {title}
          {required && (
            <Typography
              component="span"
              ml={1}
              color="secondary.main"
              fontSize="0.8rem"
              fontWeight={600}
            >
              *
            </Typography>
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>

      {existingImage && (
        <Box
          sx={{
            borderRadius: 2,
            overflow: "hidden",
            border: "1px solid rgba(148,163,184,0.35)",
          }}
        >
          <OptimizeImage
            src={existingImage}
            alt={title}
            aspectRatio="4/3"
            maxWidth="100%"
          />
          <Button
            color="error"
            onClick={onRemoveExisting}
            fullWidth
            sx={{ borderRadius: 0 }}
          >
            Remove current image
          </Button>
        </Box>
      )}

      <DropZone
        onFileUpload={onFilesChange}
        uploaded={resetToken}
        multiple={multiple}
      />
      {files?.length > 0 && (
        <Typography variant="caption" color="text.secondary">
          {files.length} file{files.length > 1 ? "s" : ""} selected
        </Typography>
      )}
    </Stack>
  </Paper>
);

const ExistingOther = ({ image, onRemove }) => (
  <Box
    sx={{
      position: "relative",
      width: 160,
      borderRadius: 2,
      overflow: "hidden",
      border: "1px solid rgba(148,163,184,0.35)",
    }}
  >
    <OptimizeImage
      src={image}
      alt="Supporting image"
      aspectRatio="4/3"
      maxWidth="100%"
    />
    <Tooltip title="Remove image">
      <IconButton
        size="small"
        color="error"
        onClick={onRemove}
        sx={{
          position: "absolute",
          top: 6,
          right: 6,
          bgcolor: "rgba(15,23,42,0.55)",
          color: "#fff",
          "&:hover": { bgcolor: "rgba(220,38,38,0.85)" },
        }}
      >
        <LuTrash2 size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

export default AddStoryPage;
