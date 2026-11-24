"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { AdminPage, Panel, useLoad, saving, C } from "@/components/Admin/kit";
import { api } from "@/components/Admin/api";

export default function NewGallery() {
  const router = useRouter();
  const cats = useLoad("/api/categories");
  const [form, setForm] = useState({ title: "", category: "", description: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const res = await saving(api("/api/gallery", { method: "POST", body: form }), { success: "Gallery created — now add photos" });
    setBusy(false);
    if (res?.data?._id) router.push(`/dashboard/galleries/${res.data._id}`);
  };

  return (
    <AdminPage title="New gallery" subtitle="Give it a name and a category. You’ll add photos on the next screen." maxWidth={760}>
      <Panel>
        <Box component="form" onSubmit={submit} sx={{ display: "grid", gap: 2.5 }}>
          <TextField label="Gallery name" value={form.title} onChange={set("title")} required inputProps={{ maxLength: 120 }} autoFocus />
          <TextField select label="Category" value={form.category} onChange={set("category")} required helperText="Decides where the gallery appears in the Portfolio menu.">
            {(cats.data || []).map((c) => (
              <MenuItem key={c.slug} value={c.slug}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField label="Short description (optional)" value={form.description} onChange={set("description")} multiline minRows={3} inputProps={{ maxLength: 2000 }} />
          <Box>
            <Button type="submit" variant="contained" disabled={busy || !form.title || !form.category} sx={{ bgcolor: C.ink }}>
              Create gallery
            </Button>
          </Box>
        </Box>
      </Panel>
    </AdminPage>
  );
}
