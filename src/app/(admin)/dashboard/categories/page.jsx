"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import { LuArrowUp, LuArrowDown, LuPlus, LuTrash2 } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, SaveBar, saving, C } from "@/components/Admin/kit";
import { PhotoField } from "@/components/Admin/PhotoPicker";
import { api, move } from "@/components/Admin/api";
import { ACCENT_SWATCHES } from "@/lib/accent";

export default function CategoriesAdmin() {
  const [base, setBase] = useState(null);
  const [list, setList] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await api("/api/categories");
      setBase(res.data);
      setList(JSON.parse(JSON.stringify(res.data)));
    } catch (e) {
      setError(e);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const dirty = useMemo(() => list && JSON.stringify(list) !== JSON.stringify(base), [list, base]);

  if (error) return <AdminPage title="Categories"><LoadError error={error} retry={load} /></AdminPage>;
  if (!list) return <AdminPage title="Categories"><Loading /></AdminPage>;

  const set = (i, patch) => setList((l) => l.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const save = async () => {
    setBusy(true);
    const ok = await saving(api("/api/categories", { method: "PUT", body: { categories: list } }), { success: "Categories saved" });
    setBusy(false);
    if (ok) load();
  };

  return (
    <AdminPage
      title="Categories"
      subtitle="The sections of your Portfolio menu. Order here is the order in the menu. A category can only be removed once it has no galleries."
      actions={
        <Button variant="contained" startIcon={<LuPlus />} sx={{ bgcolor: C.ink }} onClick={() => setList((l) => [...l, { slug: "", name: "", subtitle: "", intro: "", coverImage: "", showInMenu: true, showOnHome: false, accent: "terracotta", galleryCount: 0, isNew: true }])}>
          Add category
        </Button>
      }
    >
      {list.map((c, i) => (
        <Panel
          key={c.slug || `new-${i}`}
          title={c.name || "New category"}
          description={c.isNew ? "Not saved yet" : `${c.galleryCount} galler${c.galleryCount === 1 ? "y" : "ies"} · /portfolio/${c.slug}`}
          actions={
            <Box sx={{ display: "flex" }}>
              <IconButton disabled={i === 0} onClick={() => setList((l) => move(l, i, i - 1))} aria-label="Move up"><LuArrowUp /></IconButton>
              <IconButton disabled={i === list.length - 1} onClick={() => setList((l) => move(l, i, i + 1))} aria-label="Move down"><LuArrowDown /></IconButton>
              <Tooltip title={c.galleryCount ? "Move its galleries to another category first" : "Remove category"}>
                <span>
                  <IconButton disabled={c.galleryCount > 0} onClick={() => setList((l) => l.filter((_, j) => j !== i))} aria-label="Remove category"><LuTrash2 /></IconButton>
                </span>
              </Tooltip>
            </Box>
          }
        >
          <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
            <TextField label="Name" value={c.name} onChange={(e) => set(i, { name: e.target.value })} inputProps={{ maxLength: 80 }} required />
            <TextField label="Subtitle (optional)" value={c.subtitle || ""} onChange={(e) => set(i, { subtitle: e.target.value })} inputProps={{ maxLength: 120 }} />
            <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="Introduction (shown at the top of the category page)" value={c.intro || ""} onChange={(e) => set(i, { intro: e.target.value })} multiline minRows={2} inputProps={{ maxLength: 1500 }} />
            <PhotoField label="Tile photo" value={c.coverImage} onChange={(v) => set(i, { coverImage: v })} help="Empty = the first gallery’s cover." />
            <Box sx={{ display: "grid", gap: 1, alignContent: "start" }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Colour accent</Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }} role="radiogroup" aria-label="Colour accent">
                {Object.entries(ACCENT_SWATCHES).map(([k, hex]) => (
                  <Box
                    key={k}
                    component="button"
                    type="button"
                    role="radio"
                    aria-checked={c.accent === k}
                    aria-label={k}
                    onClick={() => set(i, { accent: k })}
                    sx={{ width: 34, height: 34, borderRadius: "50%", bgcolor: hex, border: c.accent === k ? `3px solid ${C.ink}` : "3px solid #fff", boxShadow: "0 0 0 1px #cbd5e1", cursor: "pointer" }}
                  />
                ))}
              </Box>
              <FormControlLabel control={<Switch checked={c.showInMenu !== false} onChange={(e) => set(i, { showInMenu: e.target.checked })} />} label="Show in the Portfolio menu" />
              {c.slug === "strangers" && <Chip size="small" label="Shown as the Strangers project page" sx={{ justifySelf: "start" }} />}
            </Box>
          </Box>
        </Panel>
      ))}
      <SaveBar dirty={dirty} busy={busy} onSave={save} onReset={() => setList(JSON.parse(JSON.stringify(base)))} />
    </AdminPage>
  );
}
