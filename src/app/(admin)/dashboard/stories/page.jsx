"use client";

import Link from "next/link";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Typography from "@mui/material/Typography";
import { LuPlus } from "react-icons/lu";
import { AdminPage, Loading, LoadError, SampleBadge, Thumb, useLoad, C } from "@/components/Admin/kit";

const isSample = (s) => /\[MOCK\]/.test(`${s.title} ${s.location} ${s.description1 || ""}`) || /picsum/.test(s.featured1 || "");

export default function StoriesAdmin() {
  const { data, loading, error, reload } = useLoad("/api/story");
  const [tab, setTab] = useState("stories");
  const list = (data || []).filter((s) => (s.section || "stories") === tab);
  return (
    <AdminPage
      title="Stories"
      subtitle="Stories appear in the Stories section; “Our Approach” articles explain how sessions work. Drafts are only visible to you."
      actions={<Button component={Link} href="/dashboard/stories/add" variant="contained" startIcon={<LuPlus />} sx={{ bgcolor: C.ink }}>New story</Button>}
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: `1px solid ${C.border}` }}>
        <Tab value="stories" label="Stories" />
        <Tab value="approach" label="Our Approach" />
      </Tabs>
      {loading ? <Loading /> : error ? <LoadError error={error} retry={reload} /> : list.length === 0 ? (
        <Typography sx={{ color: C.muted }}>Nothing here yet.</Typography>
      ) : (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {list.map((s) => (
            <Box key={s._id} component={Link} href={`/dashboard/stories/${s._id}`} sx={{ display: "flex", gap: 2, alignItems: "center", p: 1.5, bgcolor: "#fff", border: `1px solid ${C.border}`, borderRadius: 2, "&:hover": { borderColor: C.accent } }}>
              <Thumb url={s.coverImage || s.featured1} size={96} ratio={4 / 3} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, color: C.ink }}>{s.title}</Typography>
                <Typography sx={{ fontSize: 13, color: C.muted }}>{[s.location, s.createdAt && new Date(s.publishedAt || s.createdAt).toLocaleDateString("en-CA")].filter(Boolean).join(" · ")}</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}>
                {s.homeFeatured && <Chip size="small" label="On homepage" />}
                <Chip size="small" label={s.status === "draft" ? "Draft" : "Published"} color={s.status === "draft" ? "warning" : "success"} />
                <SampleBadge show={isSample(s)} />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </AdminPage>
  );
}
