"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { LuArrowLeft, LuPlus, LuTrash2, LuExternalLink } from "react-icons/lu";
import { AdminPage, Panel, Loading, LoadError, SaveBar, saving, C } from "@/components/Admin/kit";
import { PhotoField } from "@/components/Admin/PhotoPicker";
import { api } from "@/components/Admin/api";
import { computeEstimate, formatMoney } from "@/lib/estimate";
import { parsePonxiaUrl } from "@/lib/booking";

const BLANK = {
  name: "", summary: "", description: "", priceLabel: "", duration: "", coverImage: "",
  includes: [], preparation: [], extras: [],
  estimator: { enabled: false, basePrice: "", currency: "CAD" },
  booking: { mode: "inquiry", url: "", embed: true },
  relatedCategory: "", relatedArticle: "", visible: true, showOnHome: false,
};

const lines = (arr) => (arr || []).join("\n");
const toList = (text) => text.split("\n").map((s) => s.trim()).filter(Boolean);

export default function SessionEditor({ params }) {
  const router = useRouter();
  const isNew = params.id === "new";
  const [form, setForm] = useState(isNew ? { ...BLANK } : null);
  const [base, setBase] = useState(isNew ? JSON.stringify(BLANK) : null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cats, setCats] = useState([]);
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    api("/api/categories").then((r) => setCats(r.data || [])).catch(() => {});
    api("/api/story").then((r) => setArticles((r.data || []).filter((s) => s.status !== "draft"))).catch(() => {});
    if (isNew) return;
    api(`/api/sessions/${params.id}`)
      .then((r) => {
        const s = { ...BLANK, ...r.data, estimator: { ...BLANK.estimator, ...(r.data.estimator || {}) }, booking: { ...BLANK.booking, ...(r.data.booking || {}) } };
        if (s.estimator.basePrice == null) s.estimator.basePrice = "";
        setForm(s);
        setBase(JSON.stringify(s));
      })
      .catch(setError);
  }, [isNew, params.id]);

  const dirty = useMemo(() => form && JSON.stringify(form) !== base, [form, base]);
  if (error) return <AdminPage title="Session"><LoadError error={error} /></AdminPage>;
  if (!form) return <AdminPage title="Session"><Loading /></AdminPage>;

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setExtra = (i, patch) => set({ extras: form.extras.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  const ponxiaOk = form.booking.mode !== "ponxia" || !!parsePonxiaUrl(form.booking.url);
  const preview = computeEstimate({ ...form, estimator: { ...form.estimator, basePrice: form.estimator.basePrice === "" ? null : form.estimator.basePrice } }, {});

  const save = async () => {
    setBusy(true);
    const body = { ...form, estimator: { ...form.estimator, basePrice: form.estimator.basePrice === "" ? null : Number(form.estimator.basePrice) } };
    const res = await saving(isNew ? api("/api/sessions", { method: "POST", body }) : api(`/api/sessions/${params.id}`, { method: "PUT", body }));
    setBusy(false);
    if (!res?.data) return;
    if (isNew) router.replace(`/dashboard/sessions/${res.data._id}`);
    else {
      setBase(JSON.stringify(form));
    }
  };

  const remove = async () => {
    if (!window.confirm(`Remove “${form.name}”? It will disappear from the website.`)) return;
    const ok = await saving(api(`/api/sessions/${params.id}`, { method: "DELETE" }), { success: "Session removed" });
    if (ok) router.push("/dashboard/sessions");
  };

  return (
    <AdminPage
      title={form.name || "New session"}
      actions={
        <>
          <Button component={Link} href="/dashboard/sessions" startIcon={<LuArrowLeft />}>All sessions</Button>
          {!isNew && form.slug && <Button component="a" href={`/sessions/${form.slug}`} target="_blank" variant="outlined" endIcon={<LuExternalLink />}>View on site</Button>}
        </>
      }
    >
      {form.isFixture && <Alert severity="warning" sx={{ mb: 3 }}>Test fixture — these numbers are invented for testing and are not real prices.</Alert>}
      <Panel title="Description">
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
          <TextField label="Session name" value={form.name} onChange={(e) => set({ name: e.target.value })} required inputProps={{ maxLength: 120 }} />
          <TextField label="Duration (e.g. “About 1 hour”)" value={form.duration} onChange={(e) => set({ duration: e.target.value })} inputProps={{ maxLength: 80 }} />
          <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="One-line summary" value={form.summary} onChange={(e) => set({ summary: e.target.value })} inputProps={{ maxLength: 300 }} />
          <TextField sx={{ gridColumn: { md: "1 / -1" } }} label="Full description" value={form.description} onChange={(e) => set({ description: e.target.value })} multiline minRows={4} inputProps={{ maxLength: 6000 }} helperText="Empty line between paragraphs." />
          <TextField label="What’s included (one per line)" value={lines(form.includes)} onChange={(e) => set({ includes: toList(e.target.value) })} multiline minRows={3} />
          <TextField label="How to prepare (one per line)" value={lines(form.preparation)} onChange={(e) => set({ preparation: toList(e.target.value) })} multiline minRows={3} helperText="Shown as a checklist to visitors." />
          <PhotoField label="Cover photo" value={form.coverImage} onChange={(v) => set({ coverImage: v })} />
          <Box sx={{ display: "grid", alignContent: "start", gap: 1 }}>
            <FormControlLabel control={<Switch checked={form.visible !== false} onChange={(e) => set({ visible: e.target.checked })} />} label="Visible on the website" />
            <FormControlLabel control={<Switch checked={!!form.showOnHome} onChange={(e) => set({ showOnHome: e.target.checked })} />} label="Show on the homepage" />
            <TextField select size="small" label="Related portfolio category" value={form.relatedCategory} onChange={(e) => set({ relatedCategory: e.target.value })}>
              <MenuItem value="">None</MenuItem>
              {cats.map((c) => <MenuItem key={c.slug} value={c.slug}>{c.name}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Related article" value={form.relatedArticle} onChange={(e) => set({ relatedArticle: e.target.value })}>
              <MenuItem value="">None</MenuItem>
              {articles.map((a) => <MenuItem key={a._id} value={a.slug}>{a.title}</MenuItem>)}
            </TextField>
          </Box>
        </Box>
      </Panel>

      <Panel title="Price" description="Nothing is invented: if you leave these empty, visitors are invited to request a quote.">
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
          <TextField label="Price text shown on cards (optional)" placeholder="e.g. From $250" value={form.priceLabel} onChange={(e) => set({ priceLabel: e.target.value })} inputProps={{ maxLength: 80 }} />
          <FormControlLabel control={<Switch checked={!!form.estimator.enabled} onChange={(e) => set({ estimator: { ...form.estimator, enabled: e.target.checked } })} />} label="Let visitors build an estimate" />
          {form.estimator.enabled && (
            <>
              <TextField label="Starting price" type="number" inputProps={{ min: 0, step: 1 }} value={form.estimator.basePrice} onChange={(e) => set({ estimator: { ...form.estimator, basePrice: e.target.value } })} required />
              <TextField select label="Currency" value={form.estimator.currency} onChange={(e) => set({ estimator: { ...form.estimator, currency: e.target.value } })}>
                <MenuItem value="CAD">CAD</MenuItem>
                <MenuItem value="USD">USD</MenuItem>
              </TextField>
            </>
          )}
        </Box>
        {form.estimator.enabled && (
          <Box sx={{ mt: 3 }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>Optional extras</Typography>
            <Box sx={{ display: "grid", gap: 1.5 }}>
              {form.extras.map((x, i) => (
                <Box key={i} sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { md: "2fr 1fr 1fr auto" }, alignItems: "start", p: 1.5, border: `1px solid ${C.border}`, borderRadius: 2 }}>
                  <TextField size="small" label="Extra" value={x.name} onChange={(e) => setExtra(i, { name: e.target.value })} />
                  <TextField size="small" label="Price (empty = on request)" type="number" value={x.price ?? ""} onChange={(e) => setExtra(i, { price: e.target.value === "" ? null : e.target.value })} />
                  <TextField size="small" label="Max quantity" type="number" inputProps={{ min: 1, max: 10 }} value={x.maxQty || 1} onChange={(e) => setExtra(i, { maxQty: e.target.value })} />
                  <IconButton onClick={() => set({ extras: form.extras.filter((_, j) => j !== i) })} aria-label="Remove extra"><LuTrash2 /></IconButton>
                  <TextField size="small" sx={{ gridColumn: { md: "1 / 3" } }} label="Short note (optional)" value={x.note || ""} onChange={(e) => setExtra(i, { note: e.target.value })} />
                  <TextField size="small" sx={{ gridColumn: { md: "3 / 5" } }} label="Adds to checklist (one per line)" multiline value={lines(x.checklist)} onChange={(e) => setExtra(i, { checklist: toList(e.target.value) })} />
                </Box>
              ))}
            </Box>
            <Button sx={{ mt: 1.5 }} startIcon={<LuPlus />} onClick={() => set({ extras: [...form.extras, { name: "", price: null, maxQty: 1, note: "", checklist: [] }] })}>Add extra</Button>
            {preview.available && <Alert severity="info" sx={{ mt: 2 }}>Visitors will start at {formatMoney(preview.total, preview.currency)} before extras.</Alert>}
          </Box>
        )}
      </Panel>

      <Panel title="Booking" description="How visitors book this session. Ponxia keeps your calendar and payments; this site only shows or links to it.">
        <ToggleButtonGroup exclusive value={form.booking.mode} onChange={(_, v) => v && set({ booking: { ...form.booking, mode: v } })} size="small" sx={{ mb: 2 }}>
          <ToggleButton value="inquiry">Inquiry form</ToggleButton>
          <ToggleButton value="ponxia">Ponxia booking page</ToggleButton>
          <ToggleButton value="external">Other booking link</ToggleButton>
        </ToggleButtonGroup>
        {form.booking.mode !== "inquiry" && (
          <Box sx={{ display: "grid", gap: 1.5 }}>
            <TextField
              label={form.booking.mode === "ponxia" ? "Ponxia booking page link" : "Booking link"}
              placeholder={form.booking.mode === "ponxia" ? "https://app.ponxia.com/u/your-account/your-page" : "https://…"}
              value={form.booking.url}
              onChange={(e) => set({ booking: { ...form.booking, url: e.target.value } })}
              error={!ponxiaOk}
              helperText={!ponxiaOk ? "This doesn’t look like a Ponxia booking page link." : "Visitors can always send an inquiry instead."}
            />
            {form.booking.mode === "ponxia" && (
              <FormControlLabel control={<Switch checked={!!form.booking.embed} onChange={(e) => set({ booking: { ...form.booking, embed: e.target.checked } })} />} label="Show the calendar on the session page (otherwise a button opens Ponxia)" />
            )}
          </Box>
        )}
      </Panel>

      {!isNew && (
        <Panel title="Remove this session">
          <Button color="error" variant="outlined" startIcon={<LuTrash2 />} onClick={remove}>Remove session</Button>
        </Panel>
      )}
      <SaveBar dirty={dirty} busy={busy} onSave={save} label={isNew ? "Create session" : "Save changes"} onReset={isNew ? undefined : () => setForm(JSON.parse(base))} />
    </AdminPage>
  );
}
