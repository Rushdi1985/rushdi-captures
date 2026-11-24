"use client";

import { authHeaders } from "@/constants/getCookies";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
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
  LuX,
} from "react-icons/lu";

const GalleryAdminCard = ({ gallery }) => {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coverFiles, setCoverFiles] = useState([]);
  const [formState, setFormState] = useState({
    title: gallery?.title || "",
    description: gallery?.description || "",
    featured: !!gallery?.featured,
    category: gallery?.category || "other",
    coverImage: gallery?.coverImage || "",
  });

  const coverImage = useMemo(() => {
    return gallery?.coverImage || gallery?.image || gallery?.cover || "";
  }, [gallery]);

  const handleEdit = async () => {
    try {
      setLoading(true);

      let coverImage = formState.coverImage;
      if (coverFiles.length) {
        const uploaded = await cloudinaryUpload(coverFiles);
        if (uploaded?.[0]) {
          coverImage = uploaded[0];
        }
      }

      const response = await fetch(`/api/gallery?updateId=${gallery?._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ ...formState, coverImage }),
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
        elevation={0}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: "0 12px 28px rgba(26, 22, 20, 0.12)",
          },
        }}
      >
        <Box sx={{ position: "relative" }}>
          {coverImage ? (
            <CardMedia
              component="img"
              height="140"
              image={coverImage}
              alt={gallery?.title}
              sx={{ objectFit: "cover" }}
            />
          ) : (
            <Box
              sx={{
                height: 140,
                background: "#F1EFEC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#C8BFB0",
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: "36px",
                fontWeight: 300,
              }}
            >
              {gallery?.title?.charAt(0) || "G"}
            </Box>
          )}
          {gallery?.featured && (
            <Chip
              icon={<LuSparkles size={14} />}
              label="Featured"
              size="small"
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                fontSize: "9px",
                height: 20,
                fontWeight: 600,
                textTransform: "uppercase",
                background: "rgba(26,22,20,0.75)",
                color: "#EAE4DB",
                "& .MuiChip-icon": { color: "#C9A96E" },
              }}
            />
          )}
        </Box>
        <CardContent
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Box>
            <Chip
              label={gallery?.category || "other"}
              size="small"
              sx={{
                fontSize: "9px",
                height: 18,
                background: "rgba(158,122,66,0.1)",
                color: "#9E7A42",
                border: "1px solid rgba(158,122,66,0.25)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            />
          </Box>
          <Typography variant="h6" fontWeight={600}>
            {gallery?.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {gallery?.description}
          </Typography>
        </CardContent>
        <CardActions
          sx={{
            pt: 0,
            pb: 1.5,
            px: 1.5,
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "nowrap",
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              component={Link}
              href={`/dashboard/galleries/${gallery?._id}`}
              variant="outlined"
              size="small"
              startIcon={<LuLayers size={14} />}
              sx={{ color: "#374151", borderColor: "#E5E7EB" }}
            >
              Manage
            </Button>
            <Button
              onClick={() => setEditOpen(true)}
              variant="outlined"
              size="small"
              startIcon={<LuPencil size={14} />}
              sx={{ color: "#374151", borderColor: "#E5E7EB" }}
            >
              Edit
            </Button>
            <Button
              onClick={() => setDeleteOpen(true)}
              size="small"
              startIcon={<LuTrash2 size={14} />}
              sx={{ color: "#EF4444" }}
            >
              Delete
            </Button>
          </Stack>
          <Tooltip title="Open public gallery page">
            <IconButton
              component={Link}
              href={`/galleries/${gallery?._id}`}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              sx={{ color: "#9E7A42" }}
            >
              <LuExternalLink size={14} />
            </IconButton>
          </Tooltip>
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
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 0.5, color: "#374151" }}>
                Cover Image
              </Typography>
              <Typography
                variant="caption"
                sx={{ display: "block", color: "#6B7280", mb: 1.5 }}
              >
                This image appears on the portfolio listing page. Leave blank to
                auto-use the featured album photo.
              </Typography>
              {formState.coverImage && !coverFiles.length ? (
                <Box sx={{ position: "relative" }}>
                  <Box
                    component="img"
                    src={formState.coverImage}
                    sx={{
                      width: "100%",
                      height: 160,
                      objectFit: "cover",
                      borderRadius: 2,
                      border: "1px solid #E8EBF0",
                      display: "block",
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, coverImage: "" }))
                    }
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      background: "rgba(0,0,0,0.5)",
                      color: "#fff",
                      "&:hover": { background: "rgba(0,0,0,0.7)" },
                    }}
                  >
                    <LuX size={14} />
                  </IconButton>
                </Box>
              ) : (
                <DropZone onFileUpload={setCoverFiles} multiple={false} />
              )}
            </Box>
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
