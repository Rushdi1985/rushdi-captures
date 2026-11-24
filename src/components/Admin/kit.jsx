"use client";

import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import toast from "react-hot-toast";
import { api } from "./api";

export const C = {
  ink: "#24201a",
  muted: "#64748b",
  border: "#e2e8f0",
  accent: "#b4532f",
  amber: "#9e7a42",
  bg: "#f8fafc",
};

export function AdminPage({ title, subtitle, actions, children, maxWidth = 1200 }) {
  return (
    <Box sx={{ maxWidth, mx: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 } }}>
      <Box sx={{ display: "flex", gap: 2, justifyContent: "space-between", alignItems: { md: "flex-end" }, flexDirection: { xs: "column", md: "row" }, mb: 4 }}>
        <Box>
          <Typography component="h1" sx={{ fontFamily: "var(--font-display)", fontSize: { xs: 34, md: 42 }, lineHeight: 1.05, color: C.ink }}>
            {title}
          </Typography>
          {subtitle && <Typography component="div" sx={{ color: C.muted, mt: 1, maxWidth: 680 }}>{subtitle}</Typography>}
        </Box>
        {actions && <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>{actions}</Box>}
      </Box>
      {children}
    </Box>
  );
}

export function Panel({ title, description, children, actions, sx }) {
  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3.5 }, border: `1px solid ${C.border}`, borderRadius: 3, mb: 3, ...sx }}>
      {(title || actions) && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, mb: 2.5 }}>
          <Box>
            {title && <Typography component="h2" sx={{ fontWeight: 700, fontSize: 18, color: C.ink }}>{title}</Typography>}
            {description && <Typography sx={{ color: C.muted, fontSize: 14, mt: 0.5 }}>{description}</Typography>}
          </Box>
          {actions}
        </Box>
      )}
      {children}
    </Paper>
  );
}

export function SampleBadge({ show = true }) {
  if (!show) return null;
  return <Chip size="small" label="Sample data — hidden from visitors" sx={{ bgcolor: "#fef3c7", color: "#92400e", fontWeight: 600 }} />;
}

export function Loading() {
  return (
    <Box sx={{ display: "grid", placeItems: "center", py: 10 }}>
      <CircularProgress size={28} />
    </Box>
  );
}

export function LoadError({ error, retry }) {
  return (
    <Alert severity="error" action={retry && <Button color="inherit" onClick={retry}>Retry</Button>}>
      {error?.message || "Could not load this screen."}
    </Alert>
  );
}

/** Load JSON from an API path; returns { data, error, loading, reload, setData }. */
export function useLoad(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await api(path);
      setState({ data: res.data, error: null, loading: false });
    } catch (error) {
      setState({ data: null, error, loading: false });
    }
  }, [path]);
  useEffect(() => {
    reload();
  }, [reload]);
  const setData = (updater) => setState((s) => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater }));
  return { ...state, reload, setData };
}

/** Run an async save with toasts; returns the result or null. */
export async function saving(promise, { success = "Saved", pending = "Saving…" } = {}) {
  const id = toast.loading(pending);
  try {
    const res = await promise;
    toast.success(success, { id });
    return res || true;
  } catch (err) {
    toast.error(err.message || "Could not save", { id, duration: 6000 });
    return null;
  }
}

export function SaveBar({ dirty, onSave, onReset, busy, label = "Save changes" }) {
  if (!dirty) return null;
  return (
    <Box
      sx={{
        position: "sticky",
        bottom: 16,
        zIndex: 20,
        mt: 2,
        p: 1.5,
        pl: 2.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        bgcolor: C.ink,
        color: "#fff",
        borderRadius: 3,
        boxShadow: "0 20px 40px -20px rgba(0,0,0,.5)",
      }}
      role="region"
      aria-label="Unsaved changes"
    >
      <Typography sx={{ fontSize: 14 }}>You have unsaved changes.</Typography>
      <Box sx={{ display: "flex", gap: 1 }}>
        {onReset && (
          <Button onClick={onReset} sx={{ color: "#fff" }} disabled={busy}>
            Discard
          </Button>
        )}
        <Button variant="contained" onClick={onSave} disabled={busy} sx={{ bgcolor: C.accent, "&:hover": { bgcolor: "#93401f" } }}>
          {busy ? "Saving…" : label}
        </Button>
      </Box>
    </Box>
  );
}

export function Thumb({ url, size = 64, ratio = 1, sx }) {
  const src = url && url.includes("res.cloudinary.com") && url.includes("/upload/")
    ? url.replace("/upload/", `/upload/f_auto,q_auto,w_${size * 2}/`)
    : url;
  return (
    <Box
      sx={{
        width: size,
        aspectRatio: String(ratio),
        borderRadius: 1.5,
        overflow: "hidden",
        bgcolor: "#e2e8f0",
        flex: "none",
        ...sx,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />}
    </Box>
  );
}
