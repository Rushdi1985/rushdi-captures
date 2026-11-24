"use client";

import AlbumAdminCard from "@/components/Dashboard/Galleries/AlbumAdminCard";
import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import EmptyState from "@/components/Shared/EmptyState/EmptyState";
import PortfolioCard from "@/components/Home/HomePortfolio/PortfolioCard";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowLeft, LuSparkles } from "react-icons/lu";

const Album = ({ data: { data = [], galleryTitle }, isAdmin = true }) => {
  const { album: galleryId } = useParams();
  const router = useRouter();

  const [createOpen, setCreateOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newAlbum, setNewAlbum] = useState({
    title: "",
    description: "",
    featured: false,
  });

  const albums = useMemo(() => data ?? [], [data]);

  const handleCreate = async () => {
    if (!newAlbum.title.trim()) {
      toast.error("Album title is required");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/gallery/album", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...newAlbum,
          galleryId,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Unable to create album");
      }

      toast.success("Album created");
      setCreateOpen(false);
      setNewAlbum({
        title: "",
        description: "",
        featured: false,
      });
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <Container sx={{ py: { xs: 4, md: 6 } }}>
        <Stack spacing={2} mb={4}>
          <Typography variant="h3" fontWeight={600}>
            {galleryTitle}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Explore curated albums from this gallery. Tap into each collection
            to view the full story and imagery.
          </Typography>
        </Stack>

        {albums.length === 0 ? (
          <EmptyState
            title="Albums coming soon"
            description="This gallery does not have any albums yet. Please check back later."
            icon={<LuSparkles />}
          />
        ) : (
          <Grid container spacing={3}>
            {albums.map((album) => (
              <Grid item xs={12} sm={6} lg={4} key={album._id}>
                <PortfolioCard
                  item={{
                    ...album,
                    image: album.image,
                    description1: album.description,
                  }}
                  href={`/galleries/${galleryId}/${album._id}`}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    );
  }

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title={galleryTitle || "Albums"}
        subtitle="Organise your gallery into curated collections. Upload new imagery and highlight the best albums for the homepage."
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<LuArrowLeft />}
              onClick={() => router.back()}
              sx={{ textTransform: "none", borderRadius: 999 }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              startIcon={<LuSparkles />}
              onClick={() => setCreateOpen(true)}
              sx={{ textTransform: "none", borderRadius: 999 }}
            >
              New album
            </Button>
          </Stack>
        }
      />

      {albums.length === 0 ? (
        <EmptyState
          title="No albums yet"
          description="Albums help you keep related photos together. Create your first album and start adding imagery."
          icon={<LuSparkles />}
        />
      ) : (
        <Grid container spacing={3}>
          {albums.map((item) => (
            <Grid item xs={12} sm={6} lg={4} key={item._id}>
              <AlbumAdminCard album={item} galleryId={galleryId} />
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Create album</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Album title"
              value={newAlbum.title}
              onChange={(event) =>
                setNewAlbum((prev) => ({ ...prev, title: event.target.value }))
              }
              required
            />
            <TextField
              label="Description"
              value={newAlbum.description}
              onChange={(event) =>
                setNewAlbum((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              multiline
              minRows={3}
              placeholder="Optional - short note about this collection"
            />
            <Box display="flex" alignItems="center">
              <Switch
                checked={newAlbum.featured}
                onChange={(event) =>
                  setNewAlbum((prev) => ({
                    ...prev,
                    featured: event.target.checked,
                  }))
                }
              />
              <Typography variant="body2">
                Feature this album in gallery overviews
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            variant="contained"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create album"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Album;
