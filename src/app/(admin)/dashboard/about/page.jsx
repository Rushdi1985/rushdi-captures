"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import { LuPlus, LuTrash2, LuArrowUp, LuArrowDown, LuExternalLink } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, saving, C } from "@/components/Admin/kit";
import { PhotoField } from "@/components/Admin/PhotoPicker";
import { api, move } from "@/components/Admin/api";

// Bio, portrait and process steps are saved separately: saving the text can
// never touch the photo (the original bug that deleted the About portrait).
export default function AboutAdmin() {
  const [base, setBase] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const r = await api("/api/about");
      const d = r.data || {};
      const v = { text: d.text || "", shortBio: d.shortBio || "", photos: d.photos || "", photoAlt: d.photoAlt || "", process: d.process || [] };
      setBase(v);
      setForm(JSON.parse(JSON.stringify(v)));
    } catch (e) {
      setError(e);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const changed = useMemo(() => {
    if (!form || !base) return {};
    return {
      bio: form.text !== base.text || form.shortBio !== base.shortBio,
      photo: form.photos !== base.photos || form.photoAlt !== base.photoAlt,
      process: JSON.stringify(form.process) !== JSON.stringify(base.process),
    };
  }, [form, base]);

  if (error) return <AdminPage title="About"><LoadError error={error} retry={load} /></AdminPage>;
  if (!form) return <AdminPage title="About"><Loading /></AdminPage>;

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const saveFields = async (fields, success) => {
    const body = Object.fromEntries(fields.map((k) => [k, form[k]]));
    const ok = await saving(api("/api/about", { method: "PUT", body }), { success });
    if (ok) setBase((b) => ({ ...b, ...JSON.parse(JSON.stringify(body)) }));
  };
  const setStep = (i, patch) => set({ process: form.process.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  return (
    <AdminPage title="About" subtitle="Your biography, portrait and the way you work." actions={<Button component="a" href="/about" target="_blank" variant="outlined" endIcon={<LuExternalLink />}>View page</Button>}>
      <Panel title="Biography" actions={<Button variant="contained" disabled={!changed.bio} onClick={() => saveFields(["text", "shortBio"], "Biography saved")} sx={{ bgcolor: C.ink }}>Save biography</Button>}>
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <TextField label="Short introduction (one or two sentences)" value={form.shortBio} onChange={(e) => set({ shortBio: e.target.value })} multiline minRows={2} inputProps={{ maxLength: 600 }} />
          <TextField label="Full biography" value={form.text} onChange={(e) => set({ text: e.target.value })} multiline minRows={8} inputProps={{ maxLength: 8000 }} helperText="Leave an empty line between paragraphs." />
        </Box>
      </Panel>

      <Panel title="Portrait" description="Changing the text never changes this photo." actions={<Button variant="contained" disabled={!changed.photo} onClick={() => saveFields(["photos", "photoAlt"], "Portrait saved")} sx={{ bgcolor: C.ink }}>Save portrait</Button>}>
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "auto 1fr" }, alignItems: "start" }}>
          <PhotoField value={form.photos} onChange={(v) => set({ photos: v })} ratio={4 / 5} allowRemove={false} />
          <TextField label="Photo description (for screen readers & Google)" value={form.photoAlt} onChange={(e) => set({ photoAlt: e.target.value })} inputProps={{ maxLength: 200 }} />
        </Box>
      </Panel>

      <Panel title="How you work" description="Short steps shown on the About page (and on the homepage if you have no Our Approach articles)." actions={<Button variant="contained" disabled={!changed.process} onClick={() => saveFields(["process"], "Steps saved")} sx={{ bgcolor: C.ink }}>Save steps</Button>}>
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {form.process.map((s, i) => (
            <Box key={i} sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { md: "1fr 2fr auto" }, alignItems: "start" }}>
              <TextField size="small" label={`Step ${i + 1}`} value={s.title || ""} onChange={(e) => setStep(i, { title: e.target.value })} inputProps={{ maxLength: 80 }} />
              <TextField size="small" label="Description" value={s.text || ""} onChange={(e) => setStep(i, { text: e.target.value })} multiline inputProps={{ maxLength: 400 }} />
              <Box sx={{ display: "flex" }}>
                <IconButton size="small" disabled={i === 0} onClick={() => set({ process: move(form.process, i, i - 1) })} aria-label="Move up"><LuArrowUp /></IconButton>
                <IconButton size="small" disabled={i === form.process.length - 1} onClick={() => set({ process: move(form.process, i, i + 1) })} aria-label="Move down"><LuArrowDown /></IconButton>
                <IconButton size="small" onClick={() => set({ process: form.process.filter((_, j) => j !== i) })} aria-label="Remove step"><LuTrash2 /></IconButton>
              </Box>
            </Box>
          ))}
          <Box>
            <Button startIcon={<LuPlus />} onClick={() => set({ process: [...form.process, { title: "", text: "" }] })} disabled={form.process.length >= 6}>Add step</Button>
          </Box>
        </Box>
      </Panel>
    </AdminPage>
  );
}
