"use client";

import { useCallback, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import LinearProgress from "@mui/material/LinearProgress";
import Button from "@mui/material/Button";
import { LuUploadCloud, LuCheck, LuAlertTriangle, LuRotateCcw } from "react-icons/lu";
import { STATUS, addFiles, update, summary, runQueue, retryFailed, MAX_UPLOAD_MB } from "@/lib/uploadQueue";
import { prepareFile, uploadFile } from "@/lib/uploadClient";
import { C } from "./kit";

const LABEL = {
  queued: "Waiting",
  preparing: "Preparing",
  uploading: "Uploading",
  saving: "Saving",
  done: "Added",
  failed: "Failed",
};

/**
 * Drop zone with a visible, per-file upload queue.
 * - every drop is appended (earlier files are never lost)
 * - each file is saved as soon as it is uploaded (onSave)
 * - failures stay listed with the reason and a Retry button
 */
export default function UploadDropzone({ onSave, onFinished, multiple = true, compact = false, label }) {
  const [items, setItems] = useState([]);
  const ref = useRef([]);
  const running = useRef(false);

  const setAll = (next) => {
    ref.current = next;
    setItems(next);
  };
  const setItem = (key, patch) => setAll(update(ref.current, key, patch));

  const process = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      await runQueue({
        getItems: () => ref.current,
        setItem,
        prepare: prepareFile,
        upload: uploadFile,
        save: onSave,
        concurrency: 3,
      });
    } finally {
      running.current = false;
      onFinished?.(summary(ref.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSave, onFinished]);

  const onDrop = useCallback(
    (accepted, rejected) => {
      let next = addFiles(ref.current, accepted);
      for (const r of rejected) {
        next = [
          ...next,
          { key: `r${Date.now()}${Math.random()}`, name: r.file.name, size: r.file.size, status: STATUS.failed, progress: 0, error: "Not an image file.", note: "" },
        ];
      }
      setAll(next);
      process();
    },
    [process]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".avif"] },
  });

  const s = summary(items);
  const retry = (key) => {
    setAll(retryFailed(ref.current, key));
    process();
  };

  return (
    <Box>
      <Box
        {...getRootProps()}
        sx={{
          border: `2px dashed ${isDragActive ? C.accent : "#cbd5e1"}`,
          bgcolor: isDragActive ? "rgba(180,83,47,.06)" : "#fff",
          borderRadius: 3,
          p: compact ? 2.5 : 5,
          textAlign: "center",
          cursor: "pointer",
          transition: "all .2s",
          "&:hover": { borderColor: C.accent },
          "&:focus-visible": { outline: `2px solid ${C.accent}`, outlineOffset: 2 },
        }}
      >
        <input {...getInputProps()} aria-label={label || "Upload photos"} />
        <Box sx={{ display: "inline-flex", color: C.accent, mb: 1 }}>
          <LuUploadCloud size={compact ? 26 : 34} />
        </Box>
        <Typography sx={{ fontWeight: 700, color: C.ink }}>
          {label || (multiple ? "Drop photos here, or click to choose" : "Drop a photo here, or click to choose")}
        </Typography>
        <Typography sx={{ fontSize: 13, color: C.muted, mt: 0.5 }}>
          JPG, PNG, WebP or HEIC. Large photos are resized to fit {MAX_UPLOAD_MB} MB automatically. You can keep adding while others upload.
        </Typography>
      </Box>

      {items.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1, gap: 2, flexWrap: "wrap" }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }} aria-live="polite">
              {s.done} of {s.total} added{s.failed ? ` · ${s.failed} failed` : ""}{s.active ? ` · ${s.active} in progress` : ""}
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {s.failed > 0 && (
                <Button size="small" startIcon={<LuRotateCcw />} onClick={() => retry()}>
                  Retry failed
                </Button>
              )}
              {s.active === 0 && (
                <Button size="small" onClick={() => setAll(ref.current.filter((i) => i.status === STATUS.failed))}>
                  Clear finished
                </Button>
              )}
            </Box>
          </Box>
          <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 0.75, maxHeight: 320, overflowY: "auto" }}>
            {items.map((i) => (
              <Box
                component="li"
                key={i.key}
                sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, alignItems: "center", p: 1.25, borderRadius: 2, bgcolor: i.status === STATUS.failed ? "#fef2f2" : "#f8fafc", border: "1px solid #eef2f7" }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.name}</Typography>
                  {i.status === STATUS.uploading && <LinearProgress variant="determinate" value={Math.round(i.progress * 100)} sx={{ mt: 0.75, height: 4, borderRadius: 2 }} />}
                  {[STATUS.preparing, STATUS.saving, STATUS.queued].includes(i.status) && <LinearProgress sx={{ mt: 0.75, height: 4, borderRadius: 2, opacity: i.status === STATUS.queued ? 0.3 : 1 }} />}
                  {i.error && <Typography sx={{ fontSize: 12, color: "#b91c1c", mt: 0.5 }}>{i.error}</Typography>}
                  {i.note && !i.error && <Typography sx={{ fontSize: 12, color: C.muted, mt: 0.5 }}>{i.note}</Typography>}
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: 12, fontWeight: 700, color: i.status === STATUS.done ? "#15803d" : i.status === STATUS.failed ? "#b91c1c" : C.muted }}>
                  {i.status === STATUS.done && <LuCheck />}
                  {i.status === STATUS.failed && <LuAlertTriangle />}
                  {LABEL[i.status]}
                  {i.status === STATUS.failed && i.file && (
                    <Button size="small" onClick={() => retry(i.key)}>
                      Retry
                    </Button>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
