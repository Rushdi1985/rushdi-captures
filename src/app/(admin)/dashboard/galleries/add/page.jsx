"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import { postGallery } from "@/service/storiesData";
import {
  Box,
  Button,
  Container,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { LuSparkles } from "react-icons/lu";
import "./AddPortfolio.css";

const AddPortfolioPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [coverFiles, setCoverFiles] = useState([]);
  const [values, setValues] = useState({
    title: "",
    description: "",
    featured: false,
    category: "other",
  });

  const handleChange = (key) => (event) => {
    const value =
      key === "featured" ? event.target.checked : event.target.value;
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!values.title.trim() || !values.description.trim()) {
      toast.error("Please add both a title and a description");
      return;
    }

    try {
      setLoading(true);

      let coverImage = "";
      if (coverFiles.length) {
        const uploaded = await cloudinaryUpload(coverFiles);
        if (uploaded?.[0]) {
          coverImage = uploaded[0];
        }
      }

      const result = await postGallery({ ...values, coverImage });

      if (!result?.success) {
        throw new Error(result?.error || "Unable to create the gallery");
      }

      toast.success("Gallery created");
      router.push("/dashboard/galleries");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title="Create a new gallery"
        subtitle="Give your gallery a memorable title and description. You can attach albums and highlight it on the homepage later."
      />

      <Paper
        component="form"
        onSubmit={handleSubmit}
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          border: "1px solid rgba(148, 163, 184, 0.25)",
          boxShadow: "0 24px 42px rgba(15, 23, 42, 0.12)",
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.92), rgba(248,250,252,0.96))",
        }}
      >
        <Stack spacing={3}>
          <TextField
            label="Gallery title"
            placeholder="Eg. Summer destination collection"
            value={values.title}
            onChange={handleChange("title")}
            required
            fullWidth
          />
          <TextField
            label="Description"
            placeholder="Share a short story behind this gallery..."
            value={values.description}
            onChange={handleChange("description")}
            multiline
            minRows={4}
            required
            fullWidth
          />
          {/* Category */}
          <FormControl fullWidth>
            <InputLabel id="gallery-category-label">Category</InputLabel>
            <Select
              labelId="gallery-category-label"
              value={values.category || "other"}
              label="Category"
              onChange={handleChange("category")}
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
          {/* Cover Image */}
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
            <DropZone onFileUpload={setCoverFiles} multiple={false} />
          </Box>
          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={values.featured}
                  onChange={handleChange("featured")}
                  color="secondary"
                />
              }
              label="Highlight this gallery on the homepage"
            />
          </Box>
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
            onClick={() => router.back()}
            type="button"
            size="large"
            sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
          >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
              startIcon={<LuSparkles size={18} />}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create gallery"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
};

export default AddPortfolioPage;
