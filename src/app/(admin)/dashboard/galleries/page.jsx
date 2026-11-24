"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Switch from "@mui/material/Switch";
import Tooltip from "@mui/material/Tooltip";
import { LuPlus, LuHome } from "react-icons/lu";
import { AdminPage, Loading, LoadError, SampleBadge, Thumb, useLoad, saving, C } from "@/components/Admin/kit";
import { api } from "@/components/Admin/api";

export default function GalleriesAdmin() {
  const galleries = useLoad("/api/gallery");
  const cats = useLoad("/api/categories");
  const [filter, setFilter] = useState("all");

  const catName = useMemo(() => Object.fromEntries((cats.data || []).map((c) => [c.slug, c.name])), [cats.data]);
  const list = (galleries.data || []).filter((g) => filter === "all" || g.category === filter);

  const toggleHome = async (g) => {
    const ok = await saving(api(`/api/gallery?updateId=${g._id}`, { method: "PUT", body: { featured: !g.featured, homeOrder: g.featured ? null : 99 } }), {
      success: g.featured ? "Removed from homepage" : "Added to homepage strip",
    });
    if (ok) galleries.setData((d) => d.map((x) => (x._id === g._id ? { ...x, featured: !g.featured } : x)));
  };

  return (
    <AdminPage
      title="Galleries"
      subtitle="Every gallery appears on the website as soon as it has at least one photo. Click a gallery to add, order or caption photos."
      actions={
        <Button component={Link} href="/dashboard/galleries/add" variant="contained" startIcon={<LuPlus />} sx={{ bgcolor: C.ink }}>
          New gallery
        </Button>
      }
    >
      {(cats.data || []).length > 0 && (
        <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)} sx={{ mb: 3, flexWrap: "wrap" }}>
          <ToggleButton value="all">All</ToggleButton>
          {cats.data.map((c) => (
            <ToggleButton key={c.slug} value={c.slug}>
              {c.name} {c.galleryCount ? `(${c.galleryCount})` : ""}
            </ToggleButton>
          ))}
          <ToggleButton value="other">Uncategorised</ToggleButton>
        </ToggleButtonGroup>
      )}
      {galleries.loading ? (
        <Loading />
      ) : galleries.error ? (
        <LoadError error={galleries.error} retry={galleries.reload} />
      ) : list.length === 0 ? (
        <Typography sx={{ color: C.muted }}>No galleries here yet.</Typography>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 2.5 }}>
          {list.map((g) => (
            <Box key={g._id} sx={{ bgcolor: "#fff", border: `1px solid ${C.border}`, borderRadius: 3, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <Link href={`/dashboard/galleries/${g._id}`} aria-label={`Edit ${g.title}`}>
                <Thumb url={g.image} size={400} ratio={4 / 3} sx={{ width: "100%", borderRadius: 0 }} />
              </Link>
              <Box sx={{ p: 2, display: "grid", gap: 1, flex: 1 }}>
                <Typography component={Link} href={`/dashboard/galleries/${g._id}`} sx={{ fontWeight: 700, color: C.ink, "&:hover": { color: C.accent } }}>
                  {g.title}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                  <Chip size="small" label={catName[g.category] || "Uncategorised"} color={catName[g.category] ? "default" : "warning"} />
                  <Chip size="small" variant="outlined" label={`${g.photoCount} photo${g.photoCount === 1 ? "" : "s"}`} />
                  {g.photoCount === 0 && <Chip size="small" color="warning" label="Hidden until it has photos" />}
                  <SampleBadge show={g.isSample} />
                </Box>
                <Box sx={{ mt: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Tooltip title="Show in the homepage photo strip">
                    <Box sx={{ display: "flex", alignItems: "center", fontSize: 13, color: C.muted, gap: 0.5 }}>
                      <LuHome /> Homepage
                      <Switch size="small" checked={g.featured} onChange={() => toggleHome(g)} disabled={g.isSample} inputProps={{ "aria-label": `Show ${g.title} on homepage` }} />
                    </Box>
                  </Tooltip>
                  <Button size="small" component={Link} href={`/dashboard/galleries/${g._id}`}>
                    Edit
                  </Button>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </AdminPage>
  );
}
