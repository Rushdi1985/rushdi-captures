"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import { LuExternalLink } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, SaveBar, saving, C } from "@/components/Admin/kit";
import { PhotoField } from "@/components/Admin/PhotoPicker";
import OrderedPicker from "@/components/Admin/OrderedPicker";
import TextFields from "@/components/Admin/TextFields";
import { api } from "@/components/Admin/api";

const FOCAL = [
  ["center 20%", "Top"],
  ["center 35%", "Upper middle"],
  ["center 50%", "Centre"],
  ["center 70%", "Lower"],
];

export default function HomepageEditor() {
  const [base, setBase] = useState(null);
  const [form, setForm] = useState(null);
  const [lists, setLists] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [home, galleries, cats, stories, sessions, settings] = await Promise.all([
        api("/api/homepage"),
        api("/api/gallery"),
        api("/api/categories"),
        api("/api/story?section=stories"),
        api("/api/sessions"),
        api("/api/settings"),
      ]);
      const sampleIds = new Set(galleries.data.filter((g) => g.isSample).map((g) => g._id));
      const value = { ...home.data, strip: home.data.strip.filter((id) => !sampleIds.has(id)), text: settings.data?.text?.home || {} };
      setBase(value);
      setForm(JSON.parse(JSON.stringify(value)));
      setLists({ galleries: galleries.data, cats: cats.data, stories: stories.data || [], sessions: sessions.data || [] });
      setError(null);
    } catch (e) {
      setError(e);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const dirty = useMemo(() => form && JSON.stringify(form) !== JSON.stringify(base), [form, base]);

  if (error) return <AdminPage title="Homepage"><LoadError error={error} retry={load} /></AdminPage>;
  if (!form || !lists) return <AdminPage title="Homepage"><Loading /></AdminPage>;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = async () => {
    setBusy(true);
    const ok = await saving(
      Promise.all([
        api("/api/homepage", {
          method: "PUT",
          body: { hero: form.hero, strip: form.strip, categories: form.categories, featuredStoryId: form.featuredStoryId, sessions: form.sessions },
        }),
        api("/api/settings", { method: "PUT", body: { text: { home: form.text } } }),
      ]),
      { success: "Homepage updated — it’s live now" }
    );
    setBusy(false);
    if (ok) load();
  };

  const galleryOptions = lists.galleries
    .filter((g) => g.photoCount > 0)
    .map((g) => ({ value: g._id, label: g.title, image: g.image, disabled: g.isSample, note: g.isSample ? "Sample data — can’t be used" : `${g.photoCount} photos` }));
  const catOptions = lists.cats.filter((c) => c.slug !== "strangers").map((c) => ({ value: c.slug, label: c.name, note: `${c.galleryCount} galleries` }));
  const catSlugs = form.categories.map((c) => c.slug);
  const coverOf = Object.fromEntries(form.categories.map((c) => [c.slug, c.coverImage || ""]));
  const published = lists.stories.filter((s) => s.status !== "draft" && !/\[MOCK\]/.test(`${s.title} ${s.location}`));

  return (
    <AdminPage
      title="Homepage"
      subtitle="Everything on the homepage, in the order visitors see it. Save once at the bottom."
      actions={<Button component="a" href="/" target="_blank" variant="outlined" endIcon={<LuExternalLink />}>View homepage</Button>}
    >
      <Panel title="1 · Hero" description="The large opening photo, your name and tagline.">
        <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { md: "auto 1fr" }, alignItems: "start" }}>
          <Box>
            <PhotoField label="Hero photo" value={form.hero.selectedPhoto} onChange={(v) => set("hero", { ...form.hero, selectedPhoto: v })} ratio={16 / 9} allowRemove={false} help="A wide photo works best." />
            <TextField select size="small" label="Keep this part of the photo in view" value={form.hero.focalPoint} onChange={(e) => set("hero", { ...form.hero, focalPoint: e.target.value })} sx={{ mt: 2, minWidth: 260 }}>
              {FOCAL.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
              {!FOCAL.some(([v]) => v === form.hero.focalPoint) && <MenuItem value={form.hero.focalPoint}>Custom ({form.hero.focalPoint})</MenuItem>}
            </TextField>
          </Box>
          <Box sx={{ display: "grid", gap: 2 }}>
            <TextField label="Name / title" value={form.hero.title} onChange={(e) => set("hero", { ...form.hero, title: e.target.value })} inputProps={{ maxLength: 80 }} />
            <TextField label="Tagline" value={form.hero.subtitle} onChange={(e) => set("hero", { ...form.hero, subtitle: e.target.value })} multiline minRows={2} inputProps={{ maxLength: 300 }} />
            <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["heroEyebrow", "heroPrimaryCta", "heroSecondaryCta"]} />
          </Box>
        </Box>
      </Panel>

      <Panel title="2 · Recent work strip" description="Galleries shown in the scrolling strip under the hero. If none are chosen, the newest galleries appear automatically.">
        <OrderedPicker options={galleryOptions} value={form.strip} onChange={(v) => set("strip", v)} addLabel="Add a gallery" empty="None chosen — the newest galleries are shown automatically." />
      </Panel>

      <Panel title="3 · Selected portfolio" description="Category tiles. The first one is shown largest. You can choose the photo for each tile.">
        <OrderedPicker
          options={catOptions}
          value={catSlugs}
          onChange={(slugs) => set("categories", slugs.map((slug) => ({ slug, coverImage: coverOf[slug] || "" })))}
          addLabel="Add a category"
          renderExtra={(slug) => (
            <Box sx={{ mt: 1 }}>
              <PhotoField value={coverOf[slug]} onChange={(url) => set("categories", form.categories.map((c) => (c.slug === slug ? { ...c, coverImage: url } : c)))} help="Empty = the category’s first gallery cover." />
            </Box>
          )}
        />
        <Box sx={{ mt: 3 }}>
          <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["portfolioEyebrow", "portfolioTitle", "portfolioIntro"]} />
        </Box>
      </Panel>

      <Panel title="4 · Strangers feature" description="Shows automatically when the Strangers category has photos.">
        <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["strangersEyebrow", "strangersCta"]} />
      </Panel>

      <Panel title="5 · Featured story">
        <TextField select fullWidth label="Story to feature" value={form.featuredStoryId || ""} onChange={(e) => set("featuredStoryId", e.target.value || null)} helperText="Empty = your newest published story.">
          <MenuItem value="">Newest story (automatic)</MenuItem>
          {published.map((s) => <MenuItem key={s._id} value={s._id}>{s.title}</MenuItem>)}
        </TextField>
      </Panel>

      <Panel title="6 · Sessions" description="Up to three session cards. Empty = the first three sessions.">
        <OrderedPicker options={lists.sessions.filter((s) => s.visible !== false).map((s) => ({ value: s._id, label: s.name }))} value={form.sessions} onChange={(v) => set("sessions", v)} max={3} addLabel="Add a session" />
        <Box sx={{ mt: 3 }}>
          <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["sessionsEyebrow", "sessionsTitle", "sessionsIntro"]} />
        </Box>
      </Panel>

      <Panel title="7 · Our approach">
        <Alert severity="info" sx={{ mb: 2 }}>The approach steps come from your “Our Approach” articles (Stories → Our Approach), or from the process steps on the About screen.</Alert>
        <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["approachEyebrow", "approachTitle", "stripTitle", "storyEyebrow"]} />
      </Panel>

      <Panel title="8 · Closing invitation" description="The coloured section at the bottom of the homepage, with the consultation and message buttons.">
        <TextFields group="home" value={form.text} onChange={(v) => set("text", v)} only={["ctaTitle", "ctaText", "ctaButton"]} />
      </Panel>
      <Typography sx={{ color: C.muted, fontSize: 13 }}>Changes appear on the live homepage as soon as you save.</Typography>
      <SaveBar dirty={dirty} busy={busy} onSave={save} onReset={() => setForm(JSON.parse(JSON.stringify(base)))} />
    </AdminPage>
  );
}
