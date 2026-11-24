"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { LuArrowUp, LuArrowDown, LuX } from "react-icons/lu";
import { Thumb, C } from "./kit";
import { move } from "./api";

/**
 * Choose items from `options` and put them in order.
 * options: [{ value, label, image?, disabled?, note? }]
 */
export default function OrderedPicker({ options, value, onChange, max = 12, addLabel = "Add…", empty = "Nothing chosen yet.", renderExtra }) {
  const byValue = Object.fromEntries(options.map((o) => [o.value, o]));
  const chosen = value.filter((v) => byValue[v]);
  const remaining = options.filter((o) => !chosen.includes(o.value) && !o.disabled);
  return (
    <Box>
      {chosen.length === 0 && <Typography sx={{ color: C.muted, fontSize: 14, mb: 1.5 }}>{empty}</Typography>}
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1 }}>
        {chosen.map((v, i) => {
          const o = byValue[v];
          return (
            <Box component="li" key={v} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1, pr: 0.5, border: `1px solid ${C.border}`, borderRadius: 2, bgcolor: "#fff" }}>
              <Typography sx={{ width: 22, textAlign: "center", fontWeight: 700, color: C.muted }}>{i + 1}</Typography>
              {o.image !== undefined && <Thumb url={o.image} size={56} ratio={4 / 3} />}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{o.label}</Typography>
                {o.note && <Typography sx={{ fontSize: 12, color: C.muted }}>{o.note}</Typography>}
                {renderExtra?.(v, i)}
              </Box>
              <IconButton size="small" disabled={i === 0} onClick={() => onChange(move(chosen, i, i - 1))} aria-label={`Move ${o.label} up`}><LuArrowUp /></IconButton>
              <IconButton size="small" disabled={i === chosen.length - 1} onClick={() => onChange(move(chosen, i, i + 1))} aria-label={`Move ${o.label} down`}><LuArrowDown /></IconButton>
              <IconButton size="small" onClick={() => onChange(chosen.filter((x) => x !== v))} aria-label={`Remove ${o.label}`}><LuX /></IconButton>
            </Box>
          );
        })}
      </Box>
      {remaining.length > 0 && chosen.length < max && (
        <TextField select size="small" label={addLabel} value="" onChange={(e) => onChange([...chosen, e.target.value])} sx={{ mt: 1.5, minWidth: 280 }}>
          {remaining.map((o) => (
            <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
          ))}
        </TextField>
      )}
    </Box>
  );
}
