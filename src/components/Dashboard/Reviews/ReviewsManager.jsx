"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { LuStar } from "react-icons/lu";

const emptyReview = (nextOrder = 1) => ({
  title: "",
  text: "",
  order: nextOrder,
  authorName: "",
  authorRole: "",
  rating: 5,
});

const ReviewsManager = ({ reviews = [] }) => {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formState, setFormState] = useState(emptyReview());
  const [editingReview, setEditingReview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (a.order === b.order) {
        const createdA = new Date(a.createdAt || 0).getTime();
        const createdB = new Date(b.createdAt || 0).getTime();
        return createdA - createdB;
      }
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }, [reviews]);

  const handleOpenDialog = (review = null) => {
    if (review) {
      setFormState({
        title: review.title || "",
        text: review.text || "",
        order: review.order ?? 1,
        authorName: review.authorName || "",
        authorRole: review.authorRole || "",
        rating: review.rating ?? 5,
      });
      setEditingReview(review);
    } else {
      setFormState(emptyReview(reviews.length + 1));
      setEditingReview(null);
    }

    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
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
      const payload = {
        title: formState.title,
        text: formState.text,
        order: Number.isFinite(formState.order) ? formState.order : 0,
        authorName: formState.authorName,
        authorRole: formState.authorRole,
        rating: formState.rating ?? 5,
      };

      const url = editingReview
        ? `/api/home/reviews?id=${editingReview._id}`
        : "/api/home/reviews";

      const response = await fetch(url, {
        method: editingReview ? "PUT" : "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Save failed");
      }

      toast.success(
        editingReview ? "Review updated successfully" : "Review added"
      );

      handleCloseDialog();
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (review) => {
    if (!review?._id) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/home/reviews?id=${review._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Delete failed");
      }

      toast.success("Review deleted successfully");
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
        title="Testimonials"
        subtitle="Client reviews shown on the About page"
        action={
          <Button variant="contained" onClick={() => handleOpenDialog()}>
            Add Testimonial
          </Button>
        }
      />

      <Grid container spacing={3}>
        {sortedReviews.map((review) => (
          <Grid item xs={12} md={6} key={review._id}>
            <Stack
              spacing={1}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 2,
                height: "100%",
              }}
            >
              {/* Stars */}
              <Box sx={{ display: "flex", gap: 0.25, mb: 1 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <LuStar
                    key={s}
                    size={12}
                    fill={s <= (review.rating || 5) ? "#f59e0b" : "none"}
                    color={s <= (review.rating || 5) ? "#f59e0b" : "#e2e8f0"}
                  />
                ))}
              </Box>

              {/* Title (the review headline) */}
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                {review.title}
              </Typography>

              {/* Body text */}
              <Typography
                variant="caption"
                sx={{ color: "#64748b", display: "block", mb: 1 }}
              >
                {review.text}
              </Typography>

              {/* Author */}
              {review.authorName && (
                <Box sx={{ mt: "auto", pt: 1, borderTop: "1px solid #f1f5f9" }}>
                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                    — {review.authorName}
                  </Typography>
                  {review.authorRole && (
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        color: "#9E7A42",
                        fontSize: "10px",
                      }}
                    >
                      {review.authorRole}
                    </Typography>
                  )}
                </Box>
              )}

              <Stack direction="row" spacing={1} mt={1}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handleOpenDialog(review)}
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => handleDelete(review)}
                  disabled={submitting}
                >
                  Delete
                </Button>
              </Stack>
            </Stack>
          </Grid>
        ))}
        {!sortedReviews.length && (
          <Grid item xs={12}>
            <Typography color="text.secondary">
              No reviews yet. Add one to get started.
            </Typography>
          </Grid>
        )}
      </Grid>

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        component="form"
        onSubmit={handleSubmit}
      >
        <DialogTitle>
          {editingReview ? "Edit Review" : "Add Review"}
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
              label="Review"
              name="text"
              value={formState.text}
              onChange={handleInputChange}
              multiline
              minRows={4}
              fullWidth
              required
            />

            {/* Author Name */}
            <TextField
              label="Client Name"
              name="authorName"
              value={formState.authorName || ""}
              onChange={handleInputChange}
              fullWidth
              placeholder="e.g. Sarah & James"
              helperText="The client's name (displayed with the review)"
              inputProps={{ maxLength: 100 }}
            />

            {/* Author Role / Session Type */}
            <TextField
              label="Session Type"
              name="authorRole"
              value={formState.authorRole || ""}
              onChange={handleInputChange}
              fullWidth
              placeholder="e.g. Wedding Client · Ottawa 2024"
              helperText="What kind of session? Shown below the name."
              inputProps={{ maxLength: 100 }}
            />

            {/* Rating */}
            <Box>
              <Typography
                variant="caption"
                sx={{ display: "block", mb: 1, color: "#6b7280" }}
              >
                Rating
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <IconButton
                    key={star}
                    size="small"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, rating: star }))
                    }
                    sx={{
                      color:
                        star <= (formState.rating || 5)
                          ? "#f59e0b"
                          : "#e2e8f0",
                      p: 0.5,
                    }}
                  >
                    <LuStar
                      size={22}
                      fill={
                        star <= (formState.rating || 5)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </IconButton>
                ))}
              </Box>
            </Box>

            <TextField
              label="Order"
              type="number"
              name="order"
              value={formState.order}
              onChange={handleInputChange}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={submitting}>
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

export default ReviewsManager;
