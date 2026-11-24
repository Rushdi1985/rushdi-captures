"use client";

import { useEffect, useMemo, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import UploadDropzone from "./UploadDropzone";
import { Thumb, Loading, C } from "./kit";
import { api, isSampleUrl } from "./api";

/**
 * Choose a photo: from the photos already on the site (galleries, stories…)
 * or by uploading a new one. Calls onPick(url, meta).
 */
export default function PhotoPicker({ open, onClose, onPick, title = "Choose a photo", preferGallery }) {
  const [tab, setTab] = useState(0);
  const [lib, setLib] = useState(null);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!open || lib) return;
    api("/api/media")
      .then((r) => setLib(r.data || []))
      .catch(() => setLib([]));
  }, [open, lib]);

  const list = useMemo(() => {
    const items = (lib || []).filter((m) => !isSampleUrl(m.url));
    const needle = q.trim().toLowerCase();
    const filtered = needle ? items.filter((m) => m.usages?.some((u) => u.label.toLowerCase().includes(needle))) : items;
    if (preferGallery) {
      return [...filtered].sort((a, b) => Number(b.usages?.some((u) => u.galleryId === preferGallery)) - Number(a.usages?.some((u) => u.galleryId === preferGallery)));
    }
    return filtered;
  }, [lib, q, preferGallery]);

  const pick = (url, meta) => {
    onPick(url, meta);
    setSelected(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="picker-title">
      <DialogTitle id="picker-title">{title}</DialogTitle>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
        <Tab label="From your photos" />
        <Tab label="Upload new" />
      </Tabs>
      <DialogContent dividers sx={{ minHeight: 380 }}>
        {tab === 0 ? (
          lib === null ? (
            <Loading />
          ) : (
            <>
              <TextField size="small" fullWidth placeholder="Search by gallery or story name" value={q} onChange={(e) => setQ(e.target.value)} sx={{ mb: 2 }} />
              {list.length === 0 && <Typography sx={{ color: C.muted }}>No photos found. Upload one instead.</Typography>}
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 1.25 }}>
                {list.slice(0, 300).map((m) => (
                  <Box
                    key={m.url}
                    component="button"
                    type="button"
                    onClick={() => setSelected(m.url)}
                    onDoubleClick={() => pick(m.url)}
                    title={m.usages?.map((u) => u.label).join("\n")}
                    aria-pressed={selected === m.url}
                    sx={{ p: 0, border: `3px solid ${selected === m.url ? C.accent : "transparent"}`, borderRadius: 2, bgcolor: "transparent", cursor: "pointer" }}
                  >
                    <Thumb url={m.url} size={120} sx={{ width: "100%" }} />
                  </Box>
                ))}
              </Box>
            </>
          )
        ) : (
          <UploadDropzone multiple={false} onSave={async (asset) => { pick(asset.url, asset); return asset; }} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        {tab === 0 && (
          <Button variant="contained" disabled={!selected} onClick={() => pick(selected)} sx={{ bgcolor: C.ink }}>
            Use this photo
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

/** Small field: current photo + Change / Remove buttons. */
export function PhotoField({ label, value, onChange, ratio = 4 / 3, help, preferGallery, allowRemove = true }) {
  const [open, setOpen] = useState(false);
  return (
    <Box>
      {label && <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>{label}</Typography>}
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        <Thumb url={value} size={150} ratio={ratio} />
        <Box sx={{ display: "grid", gap: 1, justifyItems: "start" }}>
          <Button variant="outlined" size="small" onClick={() => setOpen(true)}>
            {value ? "Change photo" : "Choose photo"}
          </Button>
          {value && allowRemove && (
            <Button size="small" color="inherit" onClick={() => onChange("")}>
              Clear (file is kept)
            </Button>
          )}
          {help && <Typography sx={{ fontSize: 12, color: C.muted, maxWidth: 280 }}>{help}</Typography>}
        </Box>
      </Box>
      <PhotoPicker open={open} onClose={() => setOpen(false)} onPick={(url) => onChange(url)} preferGallery={preferGallery} />
    </Box>
  );
}
