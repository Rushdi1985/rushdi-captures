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
      }}
      endIcon={
        <BiLogOut size={20} style={{ color: "white", display: "block" }} />
      }
      onClick={handleLogout}
    >
      Logout
    </Button>
  );
};

export default LogoutButton;
