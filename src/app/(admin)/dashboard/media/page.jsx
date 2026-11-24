"use client";

import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { AdminPage, Loading, LoadError, Thumb, useLoad, saving, C } from "@/components/Admin/kit";
import { api, isSampleUrl } from "@/components/Admin/api";

export default function MediaLibrary() {
  const { data, loading, error, reload } = useLoad("/api/media");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [typed, setTyped] = useState("");

  const list = useMemo(() => {
    let items = data || [];
    if (filter === "unused") items = items.filter((m) => !m.usages?.length);
    if (filter === "sample") items = items.filter((m) => isSampleUrl(m.url));
    const n = q.trim().toLowerCase();
    if (n) items = items.filter((m) => m.usages?.some((u) => u.label.toLowerCase().includes(n)));
    return items;
  }, [data, filter, q]);

  const remove = async () => {
    const ok = await saving(api("/api/media", { method: "DELETE", body: { url: open.url, confirm: "DELETE" } }), { success: "Photo file deleted" });
    if (ok) {
      setOpen(null);
      reload();
    }
  };

  return (
    <AdminPage title="Photo library" subtitle="Every photo used on your website, and where it is used. Removing a photo from a gallery or story never deletes the file — files can only be deleted here, once nothing uses them.">
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3, alignItems: "center" }}>
        <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)}>
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="unused">Not used</ToggleButton>
          <ToggleButton value="sample">Sample data</ToggleButton>
        </ToggleButtonGroup>
        <TextField size="small" placeholder="Search gallery or story" value={q} onChange={(e) => setQ(e.target.value)} />
        <Typography sx={{ color: C.muted, fontSize: 14 }}>{list.length} photos</Typography>
      </Box>
      {loading ? <Loading /> : error ? <LoadError error={error} retry={reload} /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 1.5 }}>
          {list.map((m) => (
            <Box key={m.url} component="button" type="button" onClick={() => { setOpen(m); setTyped(""); }} sx={{ p: 0, border: `1px solid ${C.border}`, bgcolor: "#fff", borderRadius: 2, overflow: "hidden", textAlign: "left", cursor: "pointer" }}>
              <Thumb url={m.url} size={200} ratio={1} sx={{ width: "100%", borderRadius: 0 }} />
              <Box sx={{ p: 1 }}>
                <Typography sx={{ fontSize: 12, color: m.usages?.length ? C.ink : "#b45309", fontWeight: 600 }}>
                  {m.usages?.length ? `Used in ${m.usages.length} place${m.usages.length === 1 ? "" : "s"}` : "Not used"}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}
      <Dialog open={!!open} onClose={() => setOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Photo</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2 }}>
          {open && <Thumb url={open.url} size={520} ratio={3 / 2} sx={{ width: "100%" }} />}
          {open?.usages?.length ? (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {open.usages.map((u, i) => <Chip key={i} size="small" label={u.label} />)}
            </Box>
          ) : (
            <>
              <Typography>This photo isn’t used anywhere on the website. You can delete the file permanently — this cannot be undone.</Typography>
              <TextField size="small" label='Type DELETE to confirm' value={typed} onChange={(e) => setTyped(e.target.value)} />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(null)}>Close</Button>
          {!open?.usages?.length && (
            <Button color="error" variant="contained" disabled={typed !== "DELETE"} onClick={remove}>Delete file permanently</Button>
          )}
        </DialogActions>
      </Dialog>
    </AdminPage>
  );
}
