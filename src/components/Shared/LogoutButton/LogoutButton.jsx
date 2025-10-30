"use client";
import { authHeaders } from "@/constants/getCookies";

import { Button } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { BiLogOut } from "react-icons/bi";

const LogoutButton = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: authHeaders,
      });

      if (response.status === 200) {
        router.push("/login");
      } else {
        toast.error("Logout failed. Please try again.");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="contained"
      size="small"
      color="error"
      disabled={loading}
      sx={{
        width: "fit-content",
        display: "inline-flex",
        alignItems: "center",
        gap: 1,
        px: 2.25,
        borderRadius: 999,
        boxShadow: "0 8px 24px rgba(239,68,68,0.35)",
      }}
      endIcon={
        <BiLogOut size={18} style={{ color: "white", display: "block" }} />
      }
      onClick={handleLogout}
    >
      {loading ? "Signing out..." : "Logout"}
    </Button>
  );
};

export default LogoutButton;
