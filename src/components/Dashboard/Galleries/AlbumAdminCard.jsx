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
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  LuImage,
  LuPencil,
  LuSparkles,
  LuTrash2,
  LuExternalLink,
} from "react-icons/lu";

const AlbumAdminCard = ({ album, galleryId }) => {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formState, setFormState] = useState({
    title: album?.title || "",
    description: album?.description || "",
    featured: !!album?.featured,
  });

  const coverImage = useMemo(() => {
    return album?.image || "/assets/photographer-5.jpg";
  }, [album]);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/gallery/album?updateId=${album?._id}&galleryId=${galleryId}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(formState),
        }
      );
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Unable to update album");
      }
      toast.success("Album updated");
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
      const response = await fetch(`/api/gallery/album?id=${album?._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || result?.message || "Unable to delete album");
      }
      toast.success("Album deleted");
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
            transform: "translateY(-4px)",
            boxShadow: "0 24px 50px rgba(15, 23, 42, 0.16)",
          },
        }}
      >
        <CardMedia
          component="img"
          src={coverImage}
          alt={album?.title}
          sx={{ height: 210, objectFit: "cover" }}
        />
        <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.2 }}>
          <Typography variant="h6" fontWeight={600}>
            {album?.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {album?.description || "No description provided."}
          </Typography>
          {album?.featured && (
            <Chip
              icon={<LuSparkles size={18} />}
              label="Featured"
              color="secondary"
              size="small"
              sx={{ alignSelf: "flex-start", fontWeight: 600 }}
            />
          )}
        </CardContent>
        <CardActions
          sx={{
            px: 2.5,
            pb: 2.5,
            pt: 0,
            gap: 1.25,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            rowGap: 1.25,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Tooltip title="Edit album">
              <IconButton
                color="primary"
                size="small"
                onClick={() => setEditOpen(true)}
              >
                <LuPencil />
              </IconButton>
            </Tooltip>
            <Tooltip title="Manage images">
              <IconButton
                color="secondary"
                component={Link}
                href={`/dashboard/galleries/${galleryId}/${album?._id}`}
                size="small"
              >
                <LuImage />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete album">
              <IconButton
                color="error"
                size="small"
                onClick={() => setDeleteOpen(true)}
              >
                <LuTrash2 />
              </IconButton>
            </Tooltip>
          </Stack>
          <Box
            display="flex"
            alignItems="center"
            sx={{
              width: { xs: "100%", sm: "auto" },
              justifyContent: { xs: "flex-start", sm: "flex-end" },
            }}
          >
            <Tooltip title="Open public album page">
              <Button
                component={Link}
                href={`/galleries/${galleryId}/${album?._id}`}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="small"
                startIcon={<LuExternalLink />}
                sx={{
                  textTransform: "none",
                  borderRadius: 999,
                  mt: { xs: 0.5, sm: 0 },
                }}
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
        <DialogTitle>Edit album</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Album title"
              value={formState.title}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
              required
            />
            <TextField
              label="Description"
              value={formState.description}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              multiline
              minRows={3}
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
              {formState.featured ? "Featured album" : "Set as featured"}
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdate}
            variant="contained"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save changes"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete album</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Deleting <strong>{album?.title}</strong> will remove all linked
            images. This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={loading}>
            Keep album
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

export default AlbumAdminCard;
