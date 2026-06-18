"use client";

import { getAuthHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("en-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value;
  }
};

const ContactsPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadSubmissions = async () => {
    try {
      const res = await fetch("/api/contact", {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setSubmissions(data.data || []);
        setUnreadCount(data.unreadCount || 0);
      } else {
        toast.error("Failed to load submissions");
      }
    } catch (error) {
      toast.error("Failed to load submissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await fetch("/api/contact", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Marked as read");
        setSubmissions((prev) =>
          prev.map((s) => (s._id === id ? { ...s, read: true } : s))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Typography variant="h5" fontWeight={600}>
          Contact Submissions
        </Typography>
        <Chip
          color={unreadCount > 0 ? "primary" : "default"}
          label={`Unread: ${unreadCount}`}
        />
      </Stack>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : submissions.length === 0 ? (
        <Typography color="text.secondary">No submissions yet.</Typography>
      ) : (
        <Stack spacing={2}>
          {submissions.map((submission) => (
            <Paper
              key={submission._id}
              elevation={submission.read ? 0 : 3}
              variant={submission.read ? "outlined" : "elevation"}
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: submission.read ? "transparent" : "#eff6ff",
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                spacing={2}
              >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {submission.name}{" "}
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                    >
                      &lt;{submission.email}&gt;
                    </Typography>
                  </Typography>

                  <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5 }}>
                    {submission.subject}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 0.5,
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {submission.message}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.disabled"
                    sx={{ display: "block", mt: 1 }}
                  >
                    {formatDate(submission.createdAt)}
                  </Typography>
                </Box>

                {!submission.read && (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleMarkAsRead(submission._id)}
                    sx={{ flexShrink: 0 }}
                  >
                    Mark as Read
                  </Button>
                )}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
};

export default ContactsPage;
