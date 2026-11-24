"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { LuArrowUp, LuArrowDown, LuTrash2, LuHeading, LuPilcrow, LuImage, LuQuote, LuEye, LuArrowLeft, LuPlus } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, Thumb, saving, C } from "./kit";
import PhotoPicker, { PhotoField } from "./PhotoPicker";
import { api, move } from "./api";

const BLANK = { title: "", dek: "", section: "stories", status: "draft", location: "", category: "", coverImage: "", relatedSession: "", blocks: [{ type: "text", text: "" }] };

function legacyToBlocks(s) {
  const blocks = [];
  if (s.description1) blocks.push({ type: "text", text: s.description1 });
  if (s.featured2) blocks.push({ type: "photo", url: s.featured2, size: "wide", caption: "" });
  if (s.description2) blocks.push({ type: "text", text: s.description2 });
  const rest = [s.featured3, ...(s.otherPhotos || [])].filter(Boolean);
  if (rest.length) blocks.push({ type: "photos", urls: rest, size: "wide", caption: "" });
  if (s.description3) blocks.push({ type: "text", text: s.description3 });
  return blocks;
}

const ADD = [
  { type: "heading", label: "Heading", icon: <LuHeading />, make: () => ({ type: "heading", text: "" }) },
  { type: "text", label: "Paragraphs", icon: <LuPilcrow />, make: () => ({ type: "text", text: "" }) },
  { type: "photo", label: "Photo", icon: <LuImage />, make: () => ({ type: "photo", url: "", caption: "", alt: "", size: "wide" }) },
  { type: "photos", label: "Photo row", icon: <LuImage />, make: () => ({ type: "photos", urls: [], caption: "", size: "wide" }) },
  { type: "quote", label: "Quote", icon: <LuQuote />, make: () => ({ type: "quote", text: "", attribution: "" }) },
];

const SIZE_LABELS = { content: "Text width", wide: "Wide", full: "Full screen" };

function BlockEditor({ block, onChange }) {
  const [pick, setPick] = useState(false);
  const set = (patch) => onChange({ ...block, ...patch });
  if (block.type === "heading") return <TextField fullWidth label="Heading" value={block.text || ""} onChange={(e) => set({ text: e.target.value })} inputProps={{ maxLength: 200 }} />;
  if (block.type === "text")
    return (
      <TextField
        fullWidth
        multiline
        minRows={4}
        label="Text"
        value={block.text || ""}
        onChange={(e) => set({ text: e.target.value })}
        helperText="Leave an empty line between paragraphs. **bold**, *italic* and [link text](https://…) are supported."
        inputProps={{ maxLength: 10000 }}
      />
    );
  if (block.type === "quote")
    return (
      <Box sx={{ display: "grid", gap: 1.5 }}>
        <TextField fullWidth multiline minRows={2} label="Quote" value={block.text || ""} onChange={(e) => set({ text: e.target.value })} inputProps={{ maxLength: 1000 }} />
        <TextField label="Who said it (optional)" value={block.attribution || ""} onChange={(e) => set({ attribution: e.target.value })} inputProps={{ maxLength: 200 }} />
      </Box>
    );
  const sizePicker = (
    <ToggleButtonGroup size="small" exclusive value={block.size || "wide"} onChange={(_, v) => v && set({ size: v })}>
      {Object.entries(SIZE_LABELS).map(([k, l]) => <ToggleButton key={k} value={k}>{l}</ToggleButton>)}
    </ToggleButtonGroup>
  );
  if (block.type === "photo")
    return (
      <Box sx={{ display: "grid", gap: 1.5 }}>
        <PhotoField value={block.url} onChange={(url) => set({ url })} ratio={3 / 2} allowRemove={false} />
        <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
          <TextField label="Caption (optional)" value={block.caption || ""} onChange={(e) => set({ caption: e.target.value })} inputProps={{ maxLength: 500 }} />
          <TextField label="Description for screen readers" value={block.alt || ""} onChange={(e) => set({ alt: e.target.value })} inputProps={{ maxLength: 300 }} />
        </Box>
        {sizePicker}
      </Box>
    );
  if (block.type === "photos")
    return (
      <Box sx={{ display: "grid", gap: 1.5 }}>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
          {(block.urls || []).map((u, j) => (
            <Box key={u + j} sx={{ position: "relative" }}>
              <Thumb url={u} size={110} ratio={4 / 5} />
              <IconButton size="small" onClick={() => set({ urls: block.urls.filter((_, k) => k !== j) })} sx={{ position: "absolute", top: 2, right: 2, bgcolor: "rgba(255,255,255,.9)" }} aria-label="Remove photo from row">
                <LuTrash2 size={14} />
              </IconButton>
            </Box>
          ))}
          {(block.urls || []).length < 3 && (
            <Button variant="outlined" onClick={() => setPick(true)} startIcon={<LuPlus />}>Add photo</Button>
          )}
        </Box>
        <Typography sx={{ fontSize: 12, color: C.muted }}>Up to three photos side by side.</Typography>
        <TextField label="Caption (optional)" value={block.caption || ""} onChange={(e) => set({ caption: e.target.value })} inputProps={{ maxLength: 500 }} />
        {sizePicker}
        <PhotoPicker open={pick} onClose={() => setPick(false)} onPick={(url) => set({ urls: [...(block.urls || []), url] })} />
      </Box>
    );
  return null;
}

export default function StoryEditor({ id }) {
  const router = useRouter();
  const [story, setStory] = useState(id ? null : { ...BLANK });
  const [saved, setSaved] = useState(id ? null : JSON.stringify(BLANK));
  const [error, setError] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [cats, setCats] = useState([]);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api("/api/sessions").then((r) => setSessions(r.data || [])).catch(() => {});
    api("/api/categories").then((r) => setCats(r.data || [])).catch(() => {});
    if (!id) return;
    api(`/api/story/${id}`)
      .then((r) => {
        const s = r.data;
        const value = {
          _id: s._id,
          slug: s.slug,
          title: s.title || "",
          dek: s.dek || "",
          section: s.section || "stories",
          status: s.status || "published",
          location: s.location || "",
          category: s.category || "",
          coverImage: s.coverImage || s.featured1 || "",
          relatedSession: s.relatedSession || "",
          blocks: s.blocks?.length ? s.blocks : legacyToBlocks(s),
          legacy: !s.blocks?.length,
        };
        setStory(value);
        // Legacy stories count as unsaved until converted to blocks.
        setSaved(value.legacy ? "" : JSON.stringify(value));
      })
      .catch(setError);
  }, [id]);

  const dirty = useMemo(() => story && JSON.stringify(story) !== saved, [story, saved]);
  useEffect(() => {
    const warn = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (error) return <AdminPage title="Story"><LoadError error={error} /></AdminPage>;
  if (!story) return <AdminPage title="Story"><Loading /></AdminPage>;

  const set = (patch) => setStory((s) => ({ ...s, ...patch }));
  const setBlock = (i, b) => set({ blocks: story.blocks.map((x, j) => (j === i ? b : x)) });

  const save = async (status = story.status, { preview = false } = {}) => {
    setBusy(true);
    const body = { title: story.title, dek: story.dek, section: story.section, status, location: story.location, category: story.category, coverImage: story.coverImage, relatedSession: story.relatedSession, blocks: story.blocks };
    const res = await saving(
      story._id ? api(`/api/story/${story._id}`, { method: "PUT", body }) : api("/api/story", { method: "POST", body }),
      { success: status === "published" ? (story.status === "published" ? "Saved — live on the website" : "Published!") : "Draft saved" }
    );
    setBusy(false);
    if (!res?.data) return;
    const s = res.data;
    const value = { ...story, status, _id: s._id, slug: s.slug, legacy: false };
    setStory(value);
    setSaved(JSON.stringify(value));
    if (!id) router.replace(`/dashboard/stories/${s._id}`);
    if (preview) window.open(`/stories/${s.slug}?preview=1`, "_blank", "noopener");
  };

  const remove = async () => {
    const ok = await saving(api(`/api/story/${story._id}`, { method: "DELETE" }), { success: "Story removed (photo files kept)" });
    if (ok) router.push("/dashboard/stories");
  };

  return (
    <AdminPage
      title={story.title || "New story"}
      subtitle={
        <Box component="span" sx={{ display: "inline-flex", gap: 1, alignItems: "center" }}>
          <Chip size="small" label={story.status === "draft" ? "Draft — not visible" : "Published"} color={story.status === "draft" ? "warning" : "success"} />
          {story.section === "approach" ? "Our Approach article" : "Story"}
        </Box>
      }
      actions={
        <>
          <Button component={Link} href="/dashboard/stories" startIcon={<LuArrowLeft />}>All stories</Button>
          <Button variant="outlined" startIcon={<LuEye />} disabled={busy || !story.title} onClick={() => save(story.status, { preview: true })}>
            Save & preview
          </Button>
          {story.status === "draft" ? (
            <>
              <Button variant="outlined" disabled={busy || !story.title} onClick={() => save("draft")}>Save draft</Button>
              <Button variant="contained" disabled={busy || !story.title} onClick={() => save("published")} sx={{ bgcolor: C.accent }}>Publish</Button>
            </>
          ) : (
            <>
              <Button variant="outlined" disabled={busy} onClick={() => save("draft")}>Unpublish</Button>
              <Button variant="contained" disabled={busy || !dirty} onClick={() => save("published")} sx={{ bgcolor: C.ink }}>Save changes</Button>
            </>
          )}
        </>
      }
    >
      {story.legacy && (
        <Panel sx={{ bgcolor: "#fffbeb" }}>
          <Typography sx={{ fontSize: 14 }}>This story was written in the old editor. It has been laid out as blocks below — check it, then save. Your original text and photos are not deleted.</Typography>
        </Panel>
      )}
      <Panel title="Basics">
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
          <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="Title" value={story.title} onChange={(e) => set({ title: e.target.value })} required inputProps={{ maxLength: 140 }} />
          <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="Short introduction (optional)" helperText="One or two sentences under the title, also used in previews and Google." value={story.dek} onChange={(e) => set({ dek: e.target.value })} multiline minRows={2} inputProps={{ maxLength: 600 }} />
          <TextField select label="Where it appears" value={story.section} onChange={(e) => set({ section: e.target.value })}>
            <MenuItem value="stories">Stories</MenuItem>
            <MenuItem value="approach">Our Approach (how sessions work)</MenuItem>
          </TextField>
          <TextField label="Location (optional)" value={story.location} onChange={(e) => set({ location: e.target.value })} inputProps={{ maxLength: 120 }} />
          <TextField select label="Related category (optional)" value={story.category || ""} onChange={(e) => set({ category: e.target.value })}>
            <MenuItem value="">None</MenuItem>
            {cats.map((c) => <MenuItem key={c.slug} value={c.slug}>{c.name}</MenuItem>)}
          </TextField>
          <TextField select label="Suggest a session at the end (optional)" value={story.relatedSession || ""} onChange={(e) => set({ relatedSession: e.target.value })}>
            <MenuItem value="">None</MenuItem>
            {sessions.map((s) => <MenuItem key={s._id} value={s.slug}>{s.name}</MenuItem>)}
          </TextField>
          <PhotoField label="Cover photo" value={story.coverImage} onChange={(v) => set({ coverImage: v })} ratio={16 / 9} help="Shown at the top and in story lists." />
        </Box>
      </Panel>

      <Panel title="Story" description="Build the story from blocks. Use the arrows to move a block.">
        <Box sx={{ display: "grid", gap: 2 }}>
          {story.blocks.map((b, i) => (
            <Box key={i} sx={{ border: `1px solid ${C.border}`, borderRadius: 2, p: 2, bgcolor: "#fcfcfd" }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: C.muted }}>
                  {ADD.find((a) => a.type === b.type)?.label}
                </Typography>
                <Box>
                  <IconButton size="small" disabled={i === 0} onClick={() => set({ blocks: move(story.blocks, i, i - 1) })} aria-label="Move block up"><LuArrowUp /></IconButton>
                  <IconButton size="small" disabled={i === story.blocks.length - 1} onClick={() => set({ blocks: move(story.blocks, i, i + 1) })} aria-label="Move block down"><LuArrowDown /></IconButton>
                  <IconButton size="small" onClick={() => set({ blocks: story.blocks.filter((_, j) => j !== i) })} aria-label="Remove block"><LuTrash2 /></IconButton>
                </Box>
              </Box>
              <BlockEditor block={b} onChange={(nb) => setBlock(i, nb)} />
            </Box>
          ))}
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", pt: 1 }}>
            <Typography sx={{ alignSelf: "center", fontSize: 14, color: C.muted, mr: 1 }}>Add:</Typography>
            {ADD.map((a) => (
              <Button key={a.type} variant="outlined" size="small" startIcon={a.icon} onClick={() => set({ blocks: [...story.blocks, a.make()] })}>
                {a.label}
              </Button>
            ))}
          </Box>
        </Box>
      </Panel>

      {story._id && (
        <Panel title="Remove this story" description="Removes it from the website. Photos used in it stay in your Photo library.">
          <Button color="error" variant="outlined" startIcon={<LuTrash2 />} onClick={() => setConfirmDelete(true)}>Remove story</Button>
        </Panel>
      )}
      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Remove “{story.title}”?</DialogTitle>
        <DialogContent><Typography>It will no longer appear on the website. Photo files are kept.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={remove}>Remove</Button>
        </DialogActions>
      </Dialog>
    </AdminPage>
  );
}
