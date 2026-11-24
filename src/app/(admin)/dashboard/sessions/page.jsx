"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { LuPlus, LuArrowUp, LuArrowDown } from "react-icons/lu";
import { AdminPage, Loading, LoadError, Thumb, useLoad, saving, C } from "@/components/Admin/kit";
import { api, move } from "@/components/Admin/api";

const BOOKING = { inquiry: "Inquiry form", ponxia: "Ponxia booking", external: "External link" };

export default function SessionsAdmin() {
  const { data, loading, error, reload, setData } = useLoad("/api/sessions");
  const reorder = async (next) => {
    setData(next);
    await saving(api("/api/sessions", { method: "PATCH", body: { order: next.map((s) => s._id) } }), { success: "Order saved" });
  };
  return (
    <AdminPage
      title="Sessions"
      subtitle="The photography sessions you offer. Prices are only shown if you enter them — otherwise visitors see “Request a quote”."
      actions={<Button component={Link} href="/dashboard/sessions/new" variant="contained" startIcon={<LuPlus />} sx={{ bgcolor: C.ink }}>New session</Button>}
    >
      {loading ? <Loading /> : error ? <LoadError error={error} retry={reload} /> : (data || []).length === 0 ? (
        <Typography sx={{ color: C.muted }}>No sessions yet. Create your first one.</Typography>
      ) : (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {data.map((s, i) => (
            <Box key={s._id} sx={{ display: "flex", gap: 2, alignItems: "center", p: 1.5, bgcolor: "#fff", border: `1px solid ${C.border}`, borderRadius: 2 }}>
              <Thumb url={s.coverImage} size={88} ratio={4 / 3} />
              <Box component={Link} href={`/dashboard/sessions/${s._id}`} sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, color: C.ink, "&:hover": { color: C.accent } }}>{s.name}</Typography>
                <Typography sx={{ fontSize: 13, color: C.muted }}>{[s.priceLabel || (s.estimator?.enabled ? "Estimator on" : "Request a quote"), s.duration].filter(Boolean).join(" · ")}</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}>
                {s.isFixture && <Chip size="small" label="Test fixture" color="warning" />}
                {s.visible === false && <Chip size="small" label="Hidden" />}
                {s.showOnHome && <Chip size="small" label="On homepage" />}
                <Chip size="small" variant="outlined" label={BOOKING[s.booking?.mode || "inquiry"]} />
              </Box>
              <IconButton size="small" disabled={i === 0} onClick={() => reorder(move(data, i, i - 1))} aria-label="Move up"><LuArrowUp /></IconButton>
              <IconButton size="small" disabled={i === data.length - 1} onClick={() => reorder(move(data, i, i + 1))} aria-label="Move down"><LuArrowDown /></IconButton>
            </Box>
          ))}
        </Box>
      )}
    </AdminPage>
  );
}
