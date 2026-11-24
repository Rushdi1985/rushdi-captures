"use client";

import { useEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Alert from "@mui/material/Alert";
import { AdminPage, Panel, Loading, LoadError, SaveBar, saving, C } from "@/components/Admin/kit";
import TextFields from "@/components/Admin/TextFields";
import { api } from "@/components/Admin/api";
import { TEXT_GROUPS } from "@/lib/siteText";

const FIELDS = ["phone", "email", "location", "instagram", "facebook", "linkedin", "seoTitle", "seoDesc", "bookingActive", "bookingUrl", "consultationUrl", "text"];

export default function SettingsAdmin() {
  const [base, setBase] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [group, setGroup] = useState(TEXT_GROUPS[0].key);

  const load = async () => {
    try {
      const r = await api("/api/settings");
      const d = r.data || {};
      const v = Object.fromEntries(FIELDS.map((k) => [k, k === "bookingActive" ? !!d[k] : k === "text" ? d.text || {} : d[k] || ""]));
      setBase(v);
      setForm(JSON.parse(JSON.stringify(v)));
    } catch (e) {
      setError(e);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const dirty = useMemo(() => form && JSON.stringify(form) !== JSON.stringify(base), [form, base]);

  if (error) return <AdminPage title="Settings"><LoadError error={error} retry={load} /></AdminPage>;
  if (!form) return <AdminPage title="Settings"><Loading /></AdminPage>;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async () => {
    setBusy(true);
    const ok = await saving(api("/api/settings", { method: "PUT", body: form }), { success: "Settings saved" });
    setBusy(false);
    if (ok) load();
  };

  return (
    <AdminPage title="Settings" subtitle="Contact details, social links, booking and every heading on the website.">
      <Panel title="Contact details" description="Shown in the footer, contact page and Google listing. Inquiries are always delivered to the address configured on the server.">
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr 1fr" } }}>
          <TextField label="Public email" value={form.email} onChange={set("email")} />
          <TextField label="Phone" value={form.phone} onChange={set("phone")} />
          <TextField label="Location" value={form.location} onChange={set("location")} />
        </Box>
      </Panel>
      <Panel title="Social links" description="Full links starting with https://. Empty ones are hidden.">
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr 1fr" } }}>
          <TextField label="Instagram" value={form.instagram} onChange={set("instagram")} placeholder="https://instagram.com/…" />
          <TextField label="Facebook" value={form.facebook} onChange={set("facebook")} placeholder="https://facebook.com/…" />
          <TextField label="LinkedIn" value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/…" />
        </Box>
      </Panel>
      <Panel title="Booking" description="Ponxia stays your booking system. When booking is off, every “Book” button leads to the Sessions page and inquiry form.">
        <FormControlLabel control={<Switch checked={form.bookingActive} onChange={(e) => setForm((f) => ({ ...f, bookingActive: e.target.checked }))} />} label="Online booking is active" />
        <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" }, mt: 2 }}>
          <TextField label="“Book a session” button link (optional)" value={form.bookingUrl} onChange={set("bookingUrl")} helperText="Empty = the Sessions page." placeholder="https://…" />
          <TextField label="Free consultation — Ponxia booking page (optional)" value={form.consultationUrl} onChange={set("consultationUrl")} helperText="Empty = the contact form with “Free consultation” selected." placeholder="https://app.ponxia.com/u/…" />
        </Box>
      </Panel>
      <Panel title="Search engines" description="Used for the homepage title and description on Google. Leave empty for sensible defaults.">
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <TextField label="Homepage title" value={form.seoTitle} onChange={set("seoTitle")} inputProps={{ maxLength: 70 }} helperText={`${form.seoTitle.length}/70`} />
          <TextField label="Homepage description" value={form.seoDesc} onChange={set("seoDesc")} multiline minRows={2} inputProps={{ maxLength: 160 }} helperText={`${form.seoDesc.length}/160`} />
        </Box>
      </Panel>
      <Panel title="Website text" description="Headings, buttons and short texts for each page. Empty fields use the default shown underneath.">
        <Tabs value={group} onChange={(_, v) => setGroup(v)} variant="scrollable" sx={{ mb: 2.5, borderBottom: `1px solid ${C.border}` }}>
          {TEXT_GROUPS.map((g) => <Tab key={g.key} value={g.key} label={g.label} />)}
        </Tabs>
        {group === "home" && <Alert severity="info" sx={{ mb: 2 }}>Homepage text can also be edited section by section on the Homepage screen.</Alert>}
        <TextFields group={group} value={form.text[group] || {}} onChange={(v) => setForm((f) => ({ ...f, text: { ...f.text, [group]: v } }))} />
      </Panel>
      <SaveBar dirty={dirty} busy={busy} onSave={save} onReset={() => setForm(JSON.parse(JSON.stringify(base)))} />
    </AdminPage>
  );
}
