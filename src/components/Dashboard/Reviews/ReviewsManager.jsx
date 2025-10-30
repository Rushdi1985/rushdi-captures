"use client";

import { authHeaders } from "@/constants/getCookies";
import {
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

const emptyReview = (nextOrder = 1) => ({
  title: "",
  text: "",
  order: nextOrder,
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
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Typography variant="h5" fontWeight={600}>
          Customer Reviews
        </Typography>
        <Button variant="contained" onClick={() => handleOpenDialog()}>
          Add Review
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {sortedReviews.map((review) => (
          <Grid item xs={12} md={6} key={review._id}>
            <Stack
              spacing={1.5}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 2,
                height: "100%",
              }}
            >
              <Typography variant="subtitle2" color="text.secondary">
                {String(review.order ?? 0).padStart(2, "0")}
              </Typography>
              <Typography variant="h6">{review.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {review.text}
              </Typography>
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
