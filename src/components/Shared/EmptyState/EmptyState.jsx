"use client";

import { Box, Button, Stack, Typography } from "@mui/material";
import Link from "next/link";

const EmptyState = ({ title, description, actionLabel, actionHref, icon }) => {
  return (
    <Box
      sx={{
        py: 10,
        px: 3,
        borderRadius: 4,
        background:
          "linear-gradient(145deg, rgba(241,245,249,0.85), rgba(226,232,240,0.75))",
        border: "1px solid rgba(148,163,184,0.25)",
        textAlign: "center",
        boxShadow: "inset 0 1px 1px rgba(255,255,255,0.35)",
      }}
    >
      <Stack spacing={2} alignItems="center">
        {icon && (
          <Box color="primary.main" fontSize={56} lineHeight={1}>
            {icon}
          </Box>
        )}
        <Typography variant="h5" fontWeight={600}>
          {title}
        </Typography>
        {description && (
          <Typography
            variant="body1"
            sx={{ maxWidth: 480, color: "text.secondary" }}
          >
            {description}
          </Typography>
        )}
        {actionHref && actionLabel && (
          <Button
            component={Link}
            href={actionHref}
            variant="contained"
            size="large"
            sx={{ textTransform: "none", px: 3, borderRadius: 999 }}
          >
            {actionLabel}
          </Button>
        )}
      </Stack>
    </Box>
  );
};

export default EmptyState;
