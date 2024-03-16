import { Box, CircularProgress, Typography } from "@mui/material";

const FullScreenLoading = ({ message = "Loading..." }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        height: "100vh",
        backgroundColor: "rgba(255, 255, 255, 0.9)",
      }}
    >
      <CircularProgress size={80} thickness={4} color="primary" />
      <Typography variant="h5" sx={{ mt: 2 }}>
        {message}
      </Typography>
    </Box>
  );
};

export default FullScreenLoading;
