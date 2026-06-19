"use client";

import { getAuthHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const [form, setForm] = useState({
    phone: "",
    email: "",
    location: "",
    instagram: "",
    facebook: "",
    linkedin: "",
    seoTitle: "",
    seoDesc: "",
    bookingUrl: "",
    bookingActive: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/settings", { method: "GET" });
        const data = await res.json();
        if (data.success && data.data) {
          setForm((prev) => ({ ...prev, ...data.data }));
        } else {
          toast.error("Failed to load settings");
        }
      } catch (error) {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Settings saved");
        if (data.data) setForm((prev) => ({ ...prev, ...data.data }));
      } else {
        toast.error(data.error || "Something went wrong");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container sx={{ py: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
        Site Settings
      </Typography>

      <Stack spacing={4}>
        {/* Contact Information */}
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Contact Information
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Phone"
              fullWidth
              value={form.phone || ""}
              onChange={handleChange("phone")}
            />
            <TextField
              label="Email"
              fullWidth
              value={form.email || ""}
              onChange={handleChange("email")}
            />
            <TextField
              label="Location"
              fullWidth
              value={form.location || ""}
              onChange={handleChange("location")}
            />
          </Stack>
        </Box>

        <Divider />

        {/* Social Links */}
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Social Links
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Instagram URL"
              fullWidth
              value={form.instagram || ""}
              onChange={handleChange("instagram")}
            />
            <TextField
              label="Facebook URL"
              fullWidth
              value={form.facebook || ""}
              onChange={handleChange("facebook")}
            />
            <TextField
              label="LinkedIn URL"
              fullWidth
              value={form.linkedin || ""}
              onChange={handleChange("linkedin")}
            />
          </Stack>
        </Box>

        <Divider />

        {/* SEO Defaults */}
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>
            SEO Defaults
          </Typography>
          <Stack spacing={2.5}>
            <TextField
              label="Default Page Title"
              value={form.seoTitle || ""}
              onChange={handleChange("seoTitle")}
              fullWidth
              helperText="Used when a page has no specific title set. E.g. Rushdi Ashique — Ottawa Photographer"
            />
            <TextField
              label="Default Meta Description"
              value={form.seoDesc || ""}
              onChange={handleChange("seoDesc")}
              fullWidth
              multiline
              rows={2}
              inputProps={{ maxLength: 160 }}
              helperText={`${
                (form.seoDesc || "").length
              }/160 characters. Shown in Google search results.`}
            />
          </Stack>
        </Box>

        <Divider />

        {/* Booking */}
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Booking
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Booking URL"
              fullWidth
              value={form.bookingUrl || ""}
              onChange={handleChange("bookingUrl")}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={!!form.bookingActive}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      bookingActive: e.target.checked,
                    }))
                  }
                />
              }
              label="Enable 'Book a Session' button"
            />
          </Stack>
        </Box>

        <Box>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </Box>
      </Stack>
    </Container>
  );
};

export default SettingsPage;
