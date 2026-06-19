"use client";

import { Box, Stack, Typography } from "@mui/material";

const AdminSectionHeader = ({ title, subtitle, action, label }) => {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      alignItems={{ xs: "flex-start", md: "center" }}
      justifyContent="space-between"
      sx={{
        position: "relative",
        overflow: "hidden",
        mx: 2.5,
        mt: 2,
        mb: 0,
        p: { xs: 2, md: 3 },
        borderRadius: 2,
        color: "#EAE4DB",
        background:
          "linear-gradient(135deg, #1A1614 0%, #2C2318 60%, #342B1E 100%)",
      }}
    >
      {/* Ambient light effect */}
      <Box
        sx={{
          position: "absolute",
          top: "-30px",
          right: "-30px",
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: "rgba(158,122,66,0.07)",
          pointerEvents: "none",
        }}
      />
      <Stack spacing={0.5} sx={{ position: "relative", zIndex: 1 }}>
        {label && (
          <Typography
            variant="overline"
            sx={{ color: "rgba(158,122,66,0.7)", display: "block" }}
          >
            {label}
          </Typography>
        )}
        <Typography
          sx={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 300,
            fontSize: { xs: "22px", md: "24px" },
            color: "#EAE4DB",
            lineHeight: 1.2,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            sx={{
              color: "rgba(234,228,219,0.4)",
              fontWeight: 300,
              maxWidth: 640,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Stack>
      <Box sx={{ position: "relative", zIndex: 1 }}>{action}</Box>
    </Stack>
  );
};

export default AdminSectionHeader;
