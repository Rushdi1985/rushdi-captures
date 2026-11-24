"use client";

import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  LuExternalLink,
  LuLayers,
  LuMapPin,
  LuPencil,
  LuSparkles,
  LuTrash2,
} from "react-icons/lu";
import Tooltip from "@mui/material/Tooltip";

const StoryAdminCard = ({ story }) => {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const coverImage = useMemo(() => {
    return story?.featured1 || story?.featured2 || story?.featured3 || "";
  }, [story]);

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/story/${story?._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Unable to delete story");
      }
      toast.success("Story deleted");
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
          border: "1px solid rgba(148,163,184,0.22)",
          boxShadow: "0 18px 32px rgba(15, 23, 42, 0.12)",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: "0 24px 50px rgba(15, 23, 42, 0.16)",
          },
        }}
      >
        <Box sx={{ position: "relative", height: 220 }}>
          <OptimizeImage
            src={coverImage}
            alt={story?.title}
            aspectRatio="4/3"
            maxWidth="100%"
          />
          {story?.homeFeatured && (
            <Chip
              icon={<LuSparkles size={18} />}
              label="Homepage"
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
            {story?.title}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <LuMapPin size={16} />
            <Typography variant="body2" color="text.secondary">
              {story?.location}
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {story?.description1}
          </Typography>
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
            <Tooltip title="Manage supporting gallery">
              <IconButton
                component={Link}
                href={`/dashboard/stories/view-all/${story?.slug}`}
                color="secondary"
                size="small"
              >
                <LuLayers />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit story">
              <IconButton
                component={Link}
                href={`/dashboard/stories/add?edit=${story?.slug}`}
                color="primary"
                size="small"
              >
                <LuPencil />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete story">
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
            <Tooltip title="Open public story page">
              <Button
                component={Link}
                href={`/stories/${story?.slug}`}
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
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete story</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            This will permanently remove{" "}
            <strong>{story?.title ?? "this story"}</strong> and all associated
            media.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={loading}>
            Cancel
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

export default StoryAdminCard;
