"use client";

import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import { getAuthHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuCheck, LuInbox, LuMail, LuTrash2 } from "react-icons/lu";

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("unread"); // 'all' | 'unread' | 'read'
  const [selected, setSelected] = useState(null); // contact open in detail dialog
  const [deleting, setDeleting] = useState(null); // id being deleted

  const loadContacts = async () => {
    try {
      const res = await fetch("/api/contact", {
        method: "GET",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setContacts(data.data || []);
      } else {
        toast.error("Failed to load contacts");
      }
    } catch (error) {
      toast.error("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const unreadCount = contacts.filter((c) => !c.read).length;

  const displayedContacts =
    filter === "unread"
      ? contacts.filter((c) => !c.read)
      : filter === "read"
        ? contacts.filter((c) => c.read)
        : contacts;

  const handleMarkRead = async (id) => {
    try {
      const res = await fetch("/api/contact", {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setContacts((prev) =>
          prev.map((c) => (c._id === id ? { ...c, read: true } : c))
        );
        setSelected((prev) =>
          prev && prev._id === id ? { ...prev, read: true } : prev
        );
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      const res = await fetch("/api/contact", {
        method: "DELETE",
        headers: getAuthHeaders(),
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setContacts((prev) => prev.filter((c) => c._id !== id));
        if (selected?._id === id) setSelected(null);
        toast.success("Message deleted");
      } else {
        toast.error("Delete failed");
      }
    } catch (error) {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = contacts.filter((c) => !c.read);
    if (!unread.length) return;
    await Promise.all(unread.map((c) => handleMarkRead(c._id)));
    toast.success("All marked as read");
  };

  return (
    <Container sx={{ py: 4 }}>
      <AdminSectionHeader
        title="Contacts"
        subtitle="Messages from your website contact form"
      />

      <ToggleButtonGroup
        value={filter}
        exclusive
        onChange={(_, v) => v && setFilter(v)}
        size="small"
        sx={{ mb: 2 }}
      >
        <ToggleButton value="unread">
          Unread{" "}
          {unreadCount > 0 && (
            <Chip label={unreadCount} size="small" sx={{ ml: 1 }} />
          )}
        </ToggleButton>
        <ToggleButton value="all">All</ToggleButton>
        <ToggleButton value="read">Read</ToggleButton>
      </ToggleButtonGroup>

      {filter === "unread" && unreadCount > 0 && (
        <Box>
          <Button
            size="small"
            onClick={handleMarkAllRead}
            sx={{ mb: 2, color: "#9E7A42", textTransform: "none" }}
          >
            Mark all as read
          </Button>
        </Box>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : displayedContacts.length === 0 ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <LuInbox
            size={32}
            style={{ color: "#cbd5e1", marginBottom: 8 }}
          />
          <Typography color="text.secondary">
            {filter === "unread" ? "No unread messages" : "No messages yet"}
          </Typography>
        </Box>
      ) : (
        displayedContacts.map((c) => (
          <Paper
            key={c._id}
            elevation={0}
            onClick={() => setSelected(c)}
            sx={{
              p: 2,
              mb: 1,
              borderRadius: 2,
              border: c.read
                ? "1px solid rgba(0,0,0,0.06)"
                : "1px solid rgba(158,122,66,0.35)",
              background: c.read ? "#fff" : "rgba(158,122,66,0.04)",
              cursor: "pointer",
              display: "flex",
              alignItems: "flex-start",
              gap: 2,
              "&:hover": { boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
              transition: "box-shadow 0.2s",
            }}
          >
            {/* Unread dot */}
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: c.read ? "transparent" : "#9E7A42",
                mt: 0.8,
                flexShrink: 0,
              }}
            />

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: c.read ? 400 : 600 }}
                >
                  {c.name}
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ color: "#94a3b8", ml: 1 }}
                  >
                    {c.email}
                  </Typography>
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "#94a3b8", flexShrink: 0 }}
                >
                  {new Date(c.createdAt).toLocaleDateString("en-CA", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.25 }}>
                {c.subject}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "#64748b",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {c.message}
              </Typography>
            </Box>

            {/* Action buttons — stop propagation so row click doesn't fire */}
            <Box
              sx={{ display: "flex", gap: 0.5, flexShrink: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {!c.read && (
                <Tooltip title="Mark as read">
                  <IconButton
                    size="small"
                    onClick={() => handleMarkRead(c._id)}
                  >
                    <LuCheck size={15} />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Reply by email">
                <IconButton
                  size="small"
                  component="a"
                  href={`mailto:${c.email}?subject=Re: ${encodeURIComponent(
                    c.subject
                  )}`}
                >
                  <LuMail size={15} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  onClick={() => handleDelete(c._id)}
                  disabled={deleting === c._id}
                  sx={{ "&:hover": { color: "#ef4444" } }}
                >
                  {deleting === c._id ? (
                    <CircularProgress size={13} />
                  ) : (
                    <LuTrash2 size={15} />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>
        ))
      )}

      {/* Detail dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 400 }}>
            {selected?.subject}
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            From {selected?.name} · {selected?.email}
            {" · "}
            {selected &&
              new Date(selected.createdAt).toLocaleDateString("en-CA", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Typography
            variant="body1"
            sx={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.75,
              color: "#374151",
            }}
          >
            {selected?.message}
          </Typography>
          {selected && (
            <Box sx={{ mt: 2, display: "grid", gap: 0.75, fontSize: 14, color: "#475569" }}>
              {selected.type && <div><strong>Request:</strong> {({ general: "General inquiry", consultation: "Free consultation", session: "Session request" })[selected.type] || selected.type}</div>}
              {selected.sessionSlug && <div><strong>Session:</strong> {selected.sessionSlug}</div>}
              {selected.phone && <div><strong>Phone:</strong> <a href={`tel:${selected.phone}`}>{selected.phone}</a></div>}
              {selected.estimateSummary && (
                <Box sx={{ mt: 1, p: 1.5, bgcolor: "#f8fafc", borderRadius: 1.5, whiteSpace: "pre-wrap" }}>
                  <strong>Visitor’s estimate (indicative only):</strong>
                  {"\n"}
                  {selected.estimateSummary}
                </Box>
              )}
              {selected.emailStatus === "failed" && (
                <Box sx={{ color: "#b91c1c" }}>The email notification for this message failed to send — it was saved here instead.</Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Close</Button>
          <Button
            component="a"
            href={
              selected
                ? `mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                    selected.subject
                  )}`
                : "#"
            }
            variant="contained"
            startIcon={<LuMail size={15} />}
            sx={{
              background: "#24201A",
              "&:hover": { background: "#2C2318" },
              textTransform: "none",
            }}
          >
            Reply by Email
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ContactsPage;
