"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Chip from "@mui/material/Chip";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { LuArrowLeft, LuArrowRight, LuStar, LuPencil, LuReplace, LuTrash2, LuExternalLink, LuPlus, LuGripVertical } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, SampleBadge, Thumb, SaveBar, saving, useLoad, C } from "@/components/Admin/kit";
import UploadDropzone from "@/components/Admin/UploadDropzone";
import PhotoPicker from "@/components/Admin/PhotoPicker";
import { api, move } from "@/components/Admin/api";

const LAYOUTS = [
  { value: "masonry", label: "Mosaic", help: "Natural shapes in columns — good for mixed portrait and landscape photos." },
  { value: "portrait", label: "Two columns", help: "Larger photos, two per row — good for portraits." },
  { value: "wide", label: "One column", help: "One large photo at a time with captions — good for storytelling." },
];

export default function GalleryEditor({ params }) {
  const router = useRouter();
  const id = params.album;
  const [state, setState] = useState({ loading: true, error: null, gallery: null, albums: [] });
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editPhoto, setEditPhoto] = useState(null);
  const [replaceFor, setReplaceFor] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [dragKey, setDragKey] = useState(null);
  const cats = useLoad("/api/categories");

  const load = useCallback(async () => {
    try {
      const res = await api(`/api/gallery/${id}`);
      setState({ loading: false, error: null, gallery: res.data.gallery, albums: res.data.albums });
      const g = res.data.gallery;
      setForm({ title: g.title, category: g.category, description: g.description, layout: g.layout, featured: g.featured, coverImage: g.coverImage });
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error }));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (state.loading) return <AdminPage title="Gallery"><Loading /></AdminPage>;
  if (state.error) return <AdminPage title="Gallery"><LoadError error={state.error} retry={load} /></AdminPage>;

  const { gallery, albums } = state;
  const album = albums[Math.min(tab, albums.length - 1)];
  const photos = album?.photos || [];
  const g0 = gallery;
  const dirty = form && (form.title !== g0.title || form.category !== g0.category || form.description !== g0.description || form.layout !== g0.layout || form.featured !== g0.featured);
  const setAlbumPhotos = (albumId, fn) =>
    setState((s) => ({ ...s, albums: s.albums.map((a) => (a._id === albumId ? { ...a, photos: fn(a.photos) } : a)) }));

  const saveDetails = async () => {
    setBusy(true);
    const ok = await saving(
      api(`/api/gallery?updateId=${id}`, {
        method: "PUT",
        body: { title: form.title, category: form.category, description: form.description, layout: form.layout, featured: form.featured, ...(form.featured !== g0.featured ? { homeOrder: form.featured ? 99 : null } : {}) },
      })
    );
    setBusy(false);
    if (ok) load();
  };

  const savePhoto = async (asset) => {
    const res = await api(`/api/gallery/album/${album._id}`, {
      method: "POST",
      body: { photo: { url: asset.url, publicId: asset.publicId, width: asset.width, height: asset.height, bytes: asset.bytes } },
    });
    setAlbumPhotos(album._id, (list) => (list.some((p) => p._id === res.data._id) ? list : [...list, res.data]));
    return res.data;
  };

  const reorder = async (next) => {
    setAlbumPhotos(album._id, () => next);
    try {
      await api(`/api/gallery/album/${album._id}`, { method: "PATCH", body: { order: next.map((p) => p._id) } });
    } catch (err) {
      saving(Promise.reject(err));
      load();
    }
  };

  const setCover = async (p) => {
    const ok = await saving(api(`/api/gallery/album/${album._id}?id=${p._id}`, { method: "PUT" }), { success: "Cover updated" });
    if (ok) load();
  };

  const removePhoto = async (p) => {
    const ok = await saving(api(`/api/gallery/album/${album._id}?id=${p._id}`, { method: "DELETE" }), { success: "Photo removed from this gallery (file kept in your library)" });
    if (ok) load();
  };

  const saveCaption = async () => {
    const p = editPhoto;
    const ok = await saving(api(`/api/gallery/album/${album._id}`, { method: "PATCH", body: { id: p._id, caption: p.caption || "", alt: p.alt || "" } }));
    if (ok) {
      setAlbumPhotos(album._id, (list) => list.map((x) => (x._id === p._id ? { ...x, caption: p.caption, alt: p.alt } : x)));
      setEditPhoto(null);
    }
  };

  const replacePhoto = async (url, meta) => {
    const p = replaceFor;
    const ok = await saving(
      api(`/api/gallery/album/${album._id}`, { method: "PATCH", body: { id: p._id, replaceWith: { url, width: meta?.width, height: meta?.height, publicId: meta?.publicId } } }),
      { success: "Photo replaced — caption and position kept" }
    );
    if (ok) load();
  };

  const addSet = async () => {
    const title = window.prompt("Name for the new set (e.g. “Ceremony”)");
    if (!title) return;
    const ok = await saving(api("/api/gallery/album", { method: "POST", body: { title, galleryId: id } }), { success: "Set added" });
    if (ok) {
      await load();
      setTab(albums.length);
    }
  };

  const renameSet = async () => {
    const title = window.prompt("Rename this set", album.title);
    if (!title || title === album.title) return;
    const ok = await saving(api(`/api/gallery/album?updateId=${album._id}`, { method: "PUT", body: { title } }));
    if (ok) load();
  };

  const deleteSet = async () => {
    const ok = await saving(api(`/api/gallery/album?id=${album._id}`, { method: "DELETE" }), { success: "Set removed (photo files kept)" });
    if (ok) {
      setTab(0);
      load();
    }
  };

  const deleteGallery = async () => {
    const ok = await saving(api(`/api/gallery?id=${id}`, { method: "DELETE" }), { success: "Gallery removed — photo files are kept in your library" });
    if (ok) router.push("/dashboard/galleries");
  };

  const onDrop = (targetIndex) => {
    if (dragKey == null) return;
    const from = photos.findIndex((p) => p._id === dragKey);
    setDragKey(null);
    if (from >= 0 && from !== targetIndex) reorder(move(photos, from, targetIndex));
  };

  const coverUrl = gallery.image;
  const publicHref = gallery.photoCount > 0 ? `/portfolio/${gallery.category}/${gallery.slug}` : null;

  return (
    <AdminPage
      title={gallery.title}
      subtitle={`${gallery.photoCount} photo${gallery.photoCount === 1 ? "" : "s"}${gallery.photoCount === 0 ? " · not visible on the website until a photo is added" : " · live on the website"}`}
      actions={
        <>
          <Button component={Link} href="/dashboard/galleries" startIcon={<LuArrowLeft />}>
            All galleries
          </Button>
          {publicHref && (
            <Button component="a" href={publicHref} target="_blank" rel="noopener" variant="outlined" endIcon={<LuExternalLink />}>
              View on site
            </Button>
          )}
        </>
      }
    >
      {gallery.isSample && (
        <Box sx={{ mb: 2 }}>
          <SampleBadge />
        </Box>
      )}

      <Panel title="Photos" description="Drag photos to reorder (or use the arrows). The star marks the cover photo.">
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, borderBottom: `1px solid ${C.border}`, mb: 2.5, flexWrap: "wrap" }}>
          <Tabs value={Math.min(tab, albums.length - 1)} onChange={(_, v) => setTab(v)} variant="scrollable" sx={{ flex: 1, minWidth: 0 }}>
            {albums.map((a) => (
              <Tab key={a._id} label={`${a.title} (${a.photos.length})`} />
            ))}
          </Tabs>
          <Button size="small" startIcon={<LuPlus />} onClick={addSet}>
            Add set
          </Button>
          {album && (
            <Button size="small" onClick={renameSet}>
              Rename set
            </Button>
          )}
          {albums.length > 1 && (
            <Button size="small" color="error" onClick={() => setConfirm({ kind: "set" })}>
              Remove set
            </Button>
          )}
        </Box>

        {album && <UploadDropzone key={album._id} onSave={savePhoto} label={`Add photos to “${album.title}”`} />}

        <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 3, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 1.5 }}>
          {photos.map((p, i) => {
            const isCover = p.image === coverUrl;
            return (
              <Box
                component="li"
                key={p._id}
                draggable
                onDragStart={() => setDragKey(p._id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(i)}
                sx={{ bgcolor: "#fff", border: `2px solid ${isCover ? C.amber : C.border}`, borderRadius: 2, overflow: "hidden", opacity: dragKey === p._id ? 0.4 : 1 }}
              >
                <Box sx={{ position: "relative", cursor: "grab" }}>
                  <Thumb url={p.image} size={240} ratio={1} sx={{ width: "100%", borderRadius: 0 }} />
                  <Box sx={{ position: "absolute", top: 6, left: 6, bgcolor: "rgba(0,0,0,.55)", color: "#fff", borderRadius: 1, px: 0.75, fontSize: 12, display: "flex", alignItems: "center", gap: 0.5 }}>
                    <LuGripVertical /> {i + 1}
                  </Box>
                  {isCover && <Chip size="small" label="Cover" sx={{ position: "absolute", top: 6, right: 6, bgcolor: C.amber, color: "#fff" }} />}
                </Box>
                {p.caption && <Typography sx={{ fontSize: 12, px: 1, pt: 0.75, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.caption}</Typography>}
                <Box sx={{ display: "flex", justifyContent: "space-between", p: 0.5 }}>
                  <Box>
                    <Tooltip title="Move earlier"><span><IconButton size="small" disabled={i === 0} onClick={() => reorder(move(photos, i, i - 1))} aria-label="Move earlier"><LuArrowLeft /></IconButton></span></Tooltip>
                    <Tooltip title="Move later"><span><IconButton size="small" disabled={i === photos.length - 1} onClick={() => reorder(move(photos, i, i + 1))} aria-label="Move later"><LuArrowRight /></IconButton></span></Tooltip>
                  </Box>
                  <Box>
                    <Tooltip title="Use as cover"><span><IconButton size="small" disabled={isCover} onClick={() => setCover(p)} aria-label="Use as cover"><LuStar /></IconButton></span></Tooltip>
                    <Tooltip title="Caption & description"><IconButton size="small" onClick={() => setEditPhoto({ ...p })} aria-label="Edit caption"><LuPencil /></IconButton></Tooltip>
                    <Tooltip title="Replace photo"><IconButton size="small" onClick={() => setReplaceFor(p)} aria-label="Replace photo"><LuReplace /></IconButton></Tooltip>
                    <Tooltip title="Remove from gallery"><IconButton size="small" onClick={() => setConfirm({ kind: "photo", photo: p })} aria-label="Remove photo"><LuTrash2 /></IconButton></Tooltip>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
        {album && photos.length === 0 && <Typography sx={{ color: C.muted, mt: 2 }}>This set has no photos yet.</Typography>}
      </Panel>

      {form && (
        <Panel title="Gallery details">
          <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
            <TextField label="Gallery name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} inputProps={{ maxLength: 120 }} />
            <TextField select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {(cats.data || []).map((c) => (
                <MenuItem key={c.slug} value={c.slug}>{c.name}</MenuItem>
              ))}
              {form.category === "other" && <MenuItem value="other">Uncategorised (shown under “More work”)</MenuItem>}
            </TextField>
            <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} multiline minRows={3} inputProps={{ maxLength: 2000 }} />
            <Box sx={{ gridColumn: { md: "1 / -1" } }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>Layout on the website</Typography>
              <ToggleButtonGroup exclusive value={form.layout} onChange={(_, v) => v && setForm({ ...form, layout: v })} size="small">
                {LAYOUTS.map((l) => (
                  <ToggleButton key={l.value} value={l.value}>{l.label}</ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Typography sx={{ fontSize: 13, color: C.muted, mt: 1 }}>{LAYOUTS.find((l) => l.value === form.layout)?.help}</Typography>
            </Box>
            <FormControlLabel
              control={<Switch checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} disabled={gallery.isSample} />}
              label="Show in the homepage photo strip"
            />
          </Box>
          <SaveBar dirty={dirty} busy={busy} onSave={saveDetails} onReset={() => load()} />
        </Panel>
      )}

      <Panel title="Remove this gallery" description="Removes the gallery from the website. Photo files are kept in your Photo library and can be reused.">
        <Button color="error" variant="outlined" startIcon={<LuTrash2 />} onClick={() => setConfirm({ kind: "gallery" })}>
          Remove gallery
        </Button>
      </Panel>

      <Dialog open={!!editPhoto} onClose={() => setEditPhoto(null)} fullWidth maxWidth="sm">
        <DialogTitle>Caption & description</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {editPhoto && <Thumb url={editPhoto.image} size={200} ratio={3 / 2} />}
          <TextField label="Caption (shown under the photo / in the viewer)" value={editPhoto?.caption || ""} onChange={(e) => setEditPhoto({ ...editPhoto, caption: e.target.value })} inputProps={{ maxLength: 300 }} />
          <TextField
            label="Description for screen readers & Google"
            helperText="Describe what’s in the photo, e.g. “Mother holding newborn by a window”."
            value={editPhoto?.alt || ""}
            onChange={(e) => setEditPhoto({ ...editPhoto, alt: e.target.value })}
            inputProps={{ maxLength: 200 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditPhoto(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveCaption} sx={{ bgcolor: C.ink }}>Save</Button>
        </DialogActions>
      </Dialog>

      <PhotoPicker open={!!replaceFor} onClose={() => setReplaceFor(null)} onPick={replacePhoto} title="Replace photo" />

      <Dialog open={!!confirm} onClose={() => setConfirm(null)}>
        <DialogTitle>
          {confirm?.kind === "photo" ? "Remove this photo?" : confirm?.kind === "set" ? `Remove the set “${album?.title}”?` : `Remove “${gallery.title}”?`}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {confirm?.kind === "photo"
              ? "It disappears from this gallery. The original file stays in your Photo library."
              : "It disappears from the website. Original photo files are kept in your Photo library."}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              const c = confirm;
              setConfirm(null);
              if (c.kind === "photo") removePhoto(c.photo);
              else if (c.kind === "set") deleteSet();
              else deleteGallery();
            }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </AdminPage>
  );
}
