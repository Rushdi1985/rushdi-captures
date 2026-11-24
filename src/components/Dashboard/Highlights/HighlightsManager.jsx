"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

const emptyHighlight = (nextOrder = 1) => ({
  title: "",
  description: "",
  ctaText: "Read More",
  ctaLink: "/about",
  order: nextOrder,
  image: "",
});

const HighlightsManager = ({ highlights = [] }) => {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formState, setFormState] = useState(emptyHighlight());
  const [editingHighlight, setEditingHighlight] = useState(null);
  const [files, setFiles] = useState([]);
  const [resetCounter, setResetCounter] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const sortedHighlights = useMemo(() => {
    return [...highlights].sort((a, b) => {
      if (a.order === b.order) {
        const createdA = new Date(a.createdAt || 0).getTime();
        const createdB = new Date(b.createdAt || 0).getTime();
        return createdA - createdB;
      }
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }, [highlights]);

  const openDialog = (highlight = null) => {
    if (highlight) {
      setFormState({
        title: highlight.title || "",
        description: highlight.description || "",
        ctaText: highlight.ctaText || "Read More",
        ctaLink: highlight.ctaLink || "/about",
        order: highlight.order ?? 1,
        image: highlight.image || "",
      });
      setEditingHighlight(highlight);
    } else {
      setFormState(emptyHighlight(highlights.length + 1));
      setEditingHighlight(null);
    }
    setFiles([]);
    setResetCounter((value) => value + 1);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setFiles([]);
    setResetCounter((value) => value + 1);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({
      ...prev,
      [name]: name === "order" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      let imageUrl = formState.image;

      if (!imageUrl && files.length === 0) {
        toast.error("Please upload an image for the highlight.");
        setSubmitting(false);
        return;
      }

      if (files.length) {
        const uploaded = await cloudinaryUpload(files);
        imageUrl = uploaded[0];
      }

      const payload = {
        title: formState.title,
        description: formState.description,
        ctaText: formState.ctaText,
        ctaLink: formState.ctaLink,
        order: Number.isFinite(formState.order) ? formState.order : 0,
        image: imageUrl,
      };

      const url = editingHighlight
        ? `/api/home/highlights?id=${editingHighlight._id}`
        : "/api/home/highlights";

      const response = await fetch(url, {
        method: editingHighlight ? "PUT" : "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Save failed");
      }

      toast.success(
        editingHighlight
          ? "Highlight updated successfully"
          : "Highlight created successfully"
      );

      closeDialog();
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (highlight) => {
    if (!highlight?._id) return;

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/home/highlights?id=${highlight._id}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Delete failed");
      }

      toast.success("Highlight deleted successfully");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AdminSectionHeader
        title="Highlights"
        subtitle="Featured work shown on the homepage"
        action={
          <Button variant="contained" onClick={() => openDialog()}>
            Add Highlight
          </Button>
        }
      />

      <Grid container spacing={3}>
        {sortedHighlights.map((highlight) => (
          <Grid item xs={12} sm={6} md={4} key={highlight._id}>
            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                height: "100%",
              }}
            >
              {highlight.image && (
                <OptimizeImage
                  src={highlight.image}
                  aspectRatio="16/9"
                  maxWidth="100%"
                />
              )}
              <Box
                sx={{
                  p: 2,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  {String(highlight.order ?? 0).padStart(2, "0")}
                </Typography>
                <Typography variant="h6">{highlight.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {highlight.description}
                </Typography>
                <Typography variant="body2" color="primary.main">
                  {highlight.ctaText} {"\u2192"} {highlight.ctaLink}
                </Typography>
                <Stack direction="row" spacing={1} mt={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => openDialog(highlight)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => handleDelete(highlight)}
                    disabled={submitting}
                  >
                    Delete
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Grid>
        ))}
        {!sortedHighlights.length && (
          <Grid item xs={12}>
            <Typography color="text.secondary">
              No highlights yet. Start by adding one.
            </Typography>
          </Grid>
        )}
      </Grid>

      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        maxWidth="sm"
        fullWidth
        component="form"
        onSubmit={handleSubmit}
      >
        <DialogTitle>
          {editingHighlight ? "Edit Highlight" : "Add Highlight"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Title"
              name="title"
              value={formState.title}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Description"
              name="description"
              value={formState.description}
              onChange={handleInputChange}
              fullWidth
              multiline
              minRows={3}
              required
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
            <TextField
              label="Order"
              type="number"
              name="order"
              value={formState.order}
              onChange={handleInputChange}
              fullWidth
            />
            <Typography variant="subtitle2" fontWeight={600}>
              {editingHighlight ? "Replace Image" : "Highlight Image"}
            </Typography>
            {editingHighlight?.image && !files.length && (
              <OptimizeImage
                src={editingHighlight.image}
                aspectRatio="16/9"
                maxWidth="100%"
              />
            )}
            <DropZone
              onFileUpload={setFiles}
              multiple={false}
              uploaded={resetCounter}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default HighlightsManager;
