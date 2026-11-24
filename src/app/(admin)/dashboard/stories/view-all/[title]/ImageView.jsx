"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import EmptyState from "@/components/Shared/EmptyState/EmptyState";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Container,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowLeft, LuTrash2, LuUpload } from "react-icons/lu";

const ImageView = ({ data = [], story }) => {
  const router = useRouter();
  const [otherPhotos, setOtherPhotos] = useState(
    Array.isArray(data) ? data : []
  );
  const [pendingId, setPendingId] = useState(null);
  const [newFiles, setNewFiles] = useState([]);
  const [resetToken, setResetToken] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setOtherPhotos(Array.isArray(data) ? data : []);
  }, [data]);

  const handleDelete = async (image) => {
    try {
      setPendingId(image);
      const response = await fetch(
        `/api/story/deleteOtherImages?title=${story.slug}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(image),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error || "Unable to delete image");
      }
      toast.success("Image deleted");
      setOtherPhotos((prev) => prev.filter((item) => item !== image));
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setPendingId(null);
    }
  };

  const handleUpload = async () => {
    if (newFiles.length === 0) {
      toast.error("Select image files to upload");
      return;
    }

    try {
      setUploading(true);
      const uploaded = await cloudinaryUpload(newFiles);

      if (!uploaded?.length) {
        throw new Error("Upload failed");
      }

      const response = await fetch(`/api/story/${story._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          otherPhotos: otherPhotos.concat(uploaded),
        }),
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Unable to add images");
      }

      toast.success("Images added");
      setOtherPhotos((prev) => prev.concat(uploaded));
      setNewFiles([]);
      setResetToken((value) => value + 1);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title={story?.title || "Story gallery"}
        subtitle="Manage supporting imagery for this story. Removing or adding images will immediately update the gallery for visitors."
        action={
          <Button
            variant="outlined"
            startIcon={<LuArrowLeft />}
            sx={{ textTransform: "none", borderRadius: 999 }}
            onClick={() => router.back()}
          >
            Back to stories
          </Button>
        }
      />

      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          border: "1px solid rgba(148,163,184,0.25)",
          boxShadow: "0 18px 32px rgba(15, 23, 42, 0.10)",
        }}
      >
        <Stack spacing={2}>
          <Typography variant="h6" fontWeight={600}>
            Add supporting images
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload additional photos to enrich this story’s gallery. These images appear after the primary story content.
          </Typography>
          <DropZone
            onFileUpload={setNewFiles}
            uploaded={resetToken}
            multiple
          />
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
              type="button"
              onClick={() => {
                setNewFiles([]);
                setResetToken((value) => value + 1);
              }}
              sx={{ textTransform: "none", borderRadius: 999 }}
              disabled={uploading && newFiles.length === 0}
            >
              Clear selection
            </Button>
            <Button
              type="button"
              variant="contained"
              startIcon={<LuUpload />}
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
              onClick={handleUpload}
              disabled={uploading || newFiles.length === 0}
            >
              {uploading ? "Uploading..." : "Upload images"}
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {otherPhotos.length === 0 ? (
        <EmptyState
          title="No supporting imagery yet"
          description="This story does not have additional photos. Use the uploader above to add a supporting gallery."
        />
      ) : (
        <Grid container spacing={3}>
          {otherPhotos.map((image) => {
            let fileName = image;
            try {
              fileName = new URL(image).pathname.split("/").pop();
            } catch {
              fileName = image.split("/").pop();
            }

            return (
              <Grid item xs={12} sm={6} md={4} key={image}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    overflow: "hidden",
                    border: "1px solid rgba(148,163,184,0.25)",
                    boxShadow: "0 18px 32px rgba(15, 23, 42, 0.12)",
                  }}
                >
                  <Box sx={{ aspectRatio: "4/3", position: "relative" }}>
                    <OptimizeImage
                      src={image}
                      alt={story?.title || "Story image"}
                      maxWidth="100%"
                      aspectRatio="4/3"
                    />
                  </Box>
                  <CardContent sx={{ py: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {story?.title}
                    </Typography>
                  </CardContent>
                  <CardActions
                    sx={{
                      justifyContent: "space-between",
                      px: 2,
                      py: 2,
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {fileName}
                    </Typography>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(image)}
                      disabled={pendingId === image}
                    >
                      <LuTrash2 />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {pendingId && (
        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          sx={{
            position: "fixed",
            bottom: 24,
            left: 0,
            right: 0,
            pointerEvents: "none",
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 1.5,
              borderRadius: 999,
              backgroundColor: "rgba(15,23,42,0.9)",
              color: "white",
              fontSize: "0.9rem",
              pointerEvents: "auto",
            }}
          >
            Removing image...
          </Box>
        </Stack>
      )}
    </Container>
  );
};

export default ImageView;
