"use client";

import { Stack, Typography } from "@mui/material";

const AdminSectionHeader = ({ title, subtitle, action }) => {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      alignItems={{ xs: "flex-start", md: "center" }}
      justifyContent="space-between"
      sx={{
        mb: 3,
        mt: 2,
        p: { xs: 2, md: 3 },
        borderRadius: 3,
        color: "#fff",
        boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
        background:
          "radial-gradient(circle at top left, rgba(255,255,255,0.16), transparent 40%), linear-gradient(135deg, rgba(17,24,39,0.9), rgba(30,64,175,0.8))",
      }}
    >
      <Stack spacing={0.5}>
        <Typography variant="h4" fontWeight={600} lineHeight={1.2}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" sx={{ opacity: 0.85, maxWidth: 640 }}>
            {subtitle}
          </Typography>
        )}
      </Stack>
      {action}
    </Stack>
  );
};

export default AdminSectionHeader;
