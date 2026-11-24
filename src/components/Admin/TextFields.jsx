"use client";

import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { TEXT_GROUPS } from "@/lib/siteText";

/** Edit one group of website text (headings, buttons…). value = { [fieldKey]: string } */
export default function TextFields({ group, value = {}, onChange, only }) {
  const def = TEXT_GROUPS.find((g) => g.key === group);
  if (!def) return null;
  const fields = only ? def.fields.filter((f) => only.includes(f.key)) : def.fields;
  return (
    <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { md: "1fr 1fr" } }}>
      {fields.map((f) => (
        <TextField
          key={f.key}
          label={f.label}
          value={value[f.key] ?? ""}
          placeholder={f.default || (f.review ? "Optional — leave empty to hide" : "")}
          helperText={f.default ? `Leave empty to use: “${f.default.slice(0, 60)}${f.default.length > 60 ? "…" : ""}”` : f.review ? "Optional — hidden when empty" : undefined}
          onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
          multiline={!!f.multiline}
          minRows={f.multiline ? 2 : undefined}
          inputProps={{ maxLength: 600 }}
          sx={{ gridColumn: f.multiline ? { md: "1 / -1" } : undefined }}
        />
      ))}
    </Box>
  );
}
