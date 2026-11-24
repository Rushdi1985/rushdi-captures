"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import { LuImagePlus, LuPenLine, LuLayoutTemplate, LuMail, LuExternalLink } from "react-icons/lu";
import { AdminPage, Panel, Loading, C } from "@/components/Admin/kit";
import { api } from "@/components/Admin/api";

function Stat({ label, value, href }) {
  return (
    <Box component={Link} href={href} sx={{ p: 2.5, bgcolor: "#fff", border: `1px solid ${C.border}`, borderRadius: 3, "&:hover": { borderColor: C.accent } }}>
      <Typography sx={{ fontFamily: "var(--font-display)", fontSize: 44, lineHeight: 1, color: C.ink }}>{value}</Typography>
      <Typography sx={{ color: C.muted, fontSize: 14, mt: 1 }}>{label}</Typography>
    </Box>
  );
}

export default function Overview() {
  const [d, setD] = useState(null);
  useEffect(() => {
    Promise.all([api("/api/admin/stats"), api("/api/gallery"), api("/api/story"), api("/api/sessions")])
      .then(([stats, galleries, stories, sessions]) => setD({ stats: stats.data, galleries: galleries.data, stories: stories.data, sessions: sessions.data }))
      .catch(() => setD({ stats: {}, galleries: [], stories: [], sessions: [] }));
  }, []);
  if (!d) return <AdminPage title="Welcome back"><Loading /></AdminPage>;

  const sample = d.galleries.filter((g) => g.isSample);
  const empty = d.galleries.filter((g) => g.photoCount === 0 && !g.isSample);
  const drafts = d.stories.filter((s) => s.status === "draft");
  const unpriced = d.sessions.filter((s) => !s.priceLabel && !s.estimator?.enabled && !s.isFixture);
  const todo = [
    sample.length && { sev: "warning", text: `${sample.length} sample galler${sample.length === 1 ? "y is" : "ies are"} in the database. They are hidden from visitors; you can remove them from Galleries.`, href: "/dashboard/galleries" },
    empty.length && { sev: "info", text: `${empty.length} galler${empty.length === 1 ? "y has" : "ies have"} no photos yet, so ${empty.length === 1 ? "it isn’t" : "they aren’t"} shown on the website.`, href: "/dashboard/galleries" },
    drafts.length && { sev: "info", text: `${drafts.length} draft stor${drafts.length === 1 ? "y is" : "ies are"} waiting to be published.`, href: "/dashboard/stories" },
    unpriced.length && { sev: "info", text: `${unpriced.length} session${unpriced.length === 1 ? " shows" : "s show"} “Request a quote” because no price is set.`, href: "/dashboard/sessions" },
    d.sessions.length === 0 && { sev: "info", text: "No sessions yet — add the sessions you offer so visitors can book.", href: "/dashboard/sessions/new" },
  ].filter(Boolean);

  return (
    <AdminPage title="Welcome back" subtitle="Here’s what’s on your website right now." actions={<Button component="a" href="/" target="_blank" variant="outlined" endIcon={<LuExternalLink />}>View website</Button>}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 3 }}>
        <Stat label="Galleries" value={d.galleries.filter((g) => !g.isSample).length} href="/dashboard/galleries" />
        <Stat label="Photos" value={d.stats.photos ?? "—"} href="/dashboard/media" />
        <Stat label="Stories" value={d.stories.filter((s) => s.status !== "draft" && !/\[MOCK\]/.test(`${s.title} ${s.location || ""}`)).length} href="/dashboard/stories" />
        <Stat label="Unread inquiries" value={d.stats.unreadContacts ?? 0} href="/dashboard/contacts" />
      </Box>
      <Panel title="Quick actions">
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button component={Link} href="/dashboard/galleries" variant="contained" startIcon={<LuImagePlus />} sx={{ bgcolor: C.ink }}>Add photos</Button>
          <Button component={Link} href="/dashboard/stories/add" variant="outlined" startIcon={<LuPenLine />}>Write a story</Button>
          <Button component={Link} href="/dashboard/homepage" variant="outlined" startIcon={<LuLayoutTemplate />}>Edit homepage</Button>
          <Button component={Link} href="/dashboard/contacts" variant="outlined" startIcon={<LuMail />}>Read inquiries</Button>
        </Box>
      </Panel>
      <Panel title="Worth a look">
        {todo.length === 0 ? (
          <Typography sx={{ color: C.muted }}>Everything looks good.</Typography>
        ) : (
          <Box sx={{ display: "grid", gap: 1.5 }}>
            {todo.map((t, i) => (
              <Alert key={i} severity={t.sev} action={<Button component={Link} href={t.href} color="inherit" size="small">Open</Button>}>
                {t.text}
              </Alert>
            ))}
          </Box>
        )}
      </Panel>
    </AdminPage>
  );
}
