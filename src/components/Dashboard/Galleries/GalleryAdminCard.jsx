"use client";

import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  LuLayers,
  LuPencil,
  LuTrash2,
  LuExternalLink,
  LuSparkles,
} from "react-icons/lu";

const GalleryAdminCard = ({ gallery }) => {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formState, setFormState] = useState({
    title: gallery?.title || "",
    description: gallery?.description || "",
    featured: !!gallery?.featured,
    category: gallery?.category || "other",
    coverImage: gallery?.coverImage || "",
  });

  const coverImage = useMemo(() => {
    return (
      gallery?.coverImage ||
      gallery?.image ||
      gallery?.cover ||
      "/assets/photographer-3.jpg"
    );
  }, [gallery]);

  const handleEdit = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/gallery?updateId=${gallery?._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify(formState),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error || result?.message || "Unable to update gallery"
        );
      }
      toast.success("Gallery updated");
      setEditOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/gallery?id=${gallery?._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error || result?.message || "Unable to delete gallery"
        );
      }
      toast.success("Gallery deleted");
      setDeleteOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 18px 32px rgba(15, 23, 42, 0.12)",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: "0 24px 50px rgba(15, 23, 42, 0.16)",
          },
        }}
      >
        <Box sx={{ position: "relative" }}>
          <CardMedia
            component="img"
            src={coverImage}
            alt={gallery?.title}
            sx={{
              height: 220,
              objectFit: "cover",
            }}
          />
          {gallery?.featured && (
            <Chip
              icon={<LuSparkles size={18} />}
              label="Featured"
              color="secondary"
              sx={{
                position: "absolute",
                top: 16,
                right: 16,
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            />
          )}
        </Box>
        <CardContent
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            {gallery?.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {gallery?.description}
          </Typography>
        </CardContent>
        <CardActions
          sx={{
            px: 3,
            pb: 3,
            pt: 0,
            gap: 1.5,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "nowrap",
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Manage albums">
              <IconButton
                component={Link}
                href={`/dashboard/galleries/${gallery?._id}`}
                color="primary"
                size="large"
              >
                <LuLayers />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit details">
              <IconButton
                onClick={() => setEditOpen(true)}
                color="primary"
                size="large"
              >
                <LuPencil />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete gallery">
              <IconButton
                onClick={() => setDeleteOpen(true)}
                color="error"
                size="large"
              >
                <LuTrash2 />
              </IconButton>
            </Tooltip>
          </Stack>
          <Box display="flex" alignItems="center">
            <Tooltip title="Open public gallery page">
              <Button
                component={Link}
                href={`/galleries/${gallery?._id}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="small"
                startIcon={<LuExternalLink />}
                sx={{ textTransform: "none", borderRadius: 999 }}
              >
                View live
              </Button>
            </Tooltip>
          </Box>
        </CardActions>
      </Card>

      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit gallery</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Title"
              value={formState.title}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, title: e.target.value }))
              }
              required
            />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={formState.description}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              required
            />
            <FormControl fullWidth>
              <InputLabel id="gallery-card-category-label">Category</InputLabel>
              <Select
                labelId="gallery-card-category-label"
                label="Category"
                value={formState.category || "other"}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                <MenuItem value="portraits">Portraits &amp; Families</MenuItem>
                <MenuItem value="events">Events &amp; Concert</MenuItem>
                <MenuItem value="landscape">Nature &amp; Landscape</MenuItem>
                <MenuItem value="documentary">Documentary</MenuItem>
                <MenuItem value="wedding">Wedding</MenuItem>
                <MenuItem value="strangers">Strangers</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Cover Image URL (optional)"
              value={formState.coverImage}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  coverImage: e.target.value,
                }))
              }
              helperText="Paste a Cloudinary URL. Leave blank to auto-use the featured album image."
            />
            <Button
              variant={formState.featured ? "contained" : "outlined"}
              color="secondary"
              onClick={() =>
                setFormState((prev) => ({
                  ...prev,
                  featured: !prev.featured,
                }))
              }
              sx={{ alignSelf: "flex-start", textTransform: "none" }}
              startIcon={<LuSparkles />}
            >
              {formState.featured ? "Featured gallery" : "Set as featured"}
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleEdit} variant="contained" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete gallery</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            This will permanently remove <strong>{gallery?.title}</strong> and
            all of its albums. This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={loading}>
            Keep
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default GalleryAdminCard;
