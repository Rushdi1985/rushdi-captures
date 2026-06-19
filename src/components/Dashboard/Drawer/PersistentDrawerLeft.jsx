"use client";

import { authHeaders } from "@/constants/getCookies";
import { drawerData } from "@/constants";
import { open as openFonts } from "@/constants/fonts";
import { userData } from "@/service/userData";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import toast from "react-hot-toast";
import { LuExternalLink, LuLogOut, LuMenu } from "react-icons/lu";

const EXPANDED_SIDEBAR_WIDTH = 220;
const COLLAPSED_SIDEBAR_WIDTH = 72;

const SB = {
  bg: "#1A1614",
  border: "rgba(234,228,219,0.05)",
  section: "rgba(158,122,66,0.55)",
  itemText: "rgba(234,228,219,0.45)",
  itemHover: "rgba(234,228,219,0.06)",
  itemActive: "rgba(158,122,66,0.12)",
  itemTextActive: "#EAE4DB",
  accent: "#9E7A42",
  divider: "rgba(234,228,219,0.06)",
  avatarBg: "rgba(158,122,66,0.15)",
  avatarBorder: "rgba(158,122,66,0.35)",
};

const flattenRoutes = () =>
  drawerData.flatMap((section) => section.items.map((item) => item.href));

export default function PersistentDrawerLeft({ children }) {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));

  const [expanded, setExpanded] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [unread, setUnread] = React.useState(0);
  const [isPending, startTransition] = React.useTransition();

  const collapsed = isDesktop ? !expanded : false;
  const open = !collapsed;
  const drawerWidth = collapsed ? COLLAPSED_SIDEBAR_WIDTH : EXPANDED_SIDEBAR_WIDTH;
  const username = user?.username;

  const fetchUser = React.useCallback(async (controller) => {
    try {
      const res = await userData({ signal: controller?.signal });
      setUser(res?.data);
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.log(error);
      }
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller);
    return () => controller.abort();
  }, [fetchUser]);

  React.useEffect(() => {
    let active = true;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/admin/stats", {
          headers: authHeaders,
          cache: "no-store",
        });
        const json = await res.json();
        if (active && json?.success) {
          setUnread(json.data?.unreadContacts || 0);
        }
      } catch (error) {
        // non-critical badge — ignore failures
      }
    };
    fetchUnread();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const routes = flattenRoutes();
    routes.forEach((route) => {
      router.prefetch(route);
    });
  }, [router]);

  React.useEffect(() => {
    if (!isDesktop) {
      setExpanded(true);
    }
  }, [isDesktop]);

  const handleNavigate = React.useCallback(
    (href) => {
      if (!href) return;
      startTransition(() => router.push(href));
      if (!isDesktop) {
        setMobileOpen(false);
      }
    },
    [router, startTransition, isDesktop]
  );

  const isActive = React.useCallback(
    (href) => {
      if (href === "/dashboard") {
        // Overview: only active on the exact overview page
        return pathname === "/dashboard";
      }
      // All other items: active when on that page OR any sub-page
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  const handleMenuToggle = React.useCallback(() => {
    if (isDesktop) {
      setExpanded((prev) => !prev);
    } else {
      setMobileOpen((prev) => !prev);
    }
  }, [isDesktop]);

  const handleLogout = React.useCallback(async () => {
    try {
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
      toast.error(error?.message || "Something went wrong");
    }
  }, [router]);

  const renderNavItems = () =>
    drawerData.map((section) => (
      <Box key={section.title}>
        <Typography
          sx={{
            fontSize: "8px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: SB.section,
            fontWeight: 600,
            px: 2.5,
            py: 0.5,
            display: open ? "block" : "none",
            mt: 1.5,
            mb: 0.5,
          }}
        >
          {section.title}
        </Typography>
        <List disablePadding>
          {section.items.map((item) => {
            const active = isActive(item.href);

            return (
              <Tooltip
                key={item.href}
                title={collapsed ? item.text : ""}
                placement="right"
              >
                <ListItem disablePadding sx={{ display: "block" }}>
                  <ListItemButton
                    onClick={() => handleNavigate(item.href)}
                    selected={active}
                    sx={{
                      px: 2,
                      py: 0.85,
                      mx: 1,
                      borderRadius: "6px",
                      borderLeft: "2px solid transparent",
                      color: SB.itemText,
                      gap: 1.5,
                      minHeight: 38,
                      justifyContent: collapsed ? "center" : "flex-start",
                      transition: "all 0.15s ease",
                      "&:hover": {
                        backgroundColor: SB.itemHover,
                        color: "rgba(234,228,219,0.8)",
                      },
                      ...(active && {
                        backgroundColor: SB.itemActive,
                        borderLeftColor: SB.accent,
                        color: SB.itemTextActive,
                        "&:hover": {
                          backgroundColor: SB.itemActive,
                        },
                      }),
                      "&.Mui-selected": {
                        backgroundColor: SB.itemActive,
                        "&:hover": {
                          backgroundColor: SB.itemActive,
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        color: active ? SB.accent : SB.itemText,
                        opacity: active ? 1 : 0.7,
                        fontSize: "16px",
                        "& svg": { fontSize: "16px" },
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={item.text}
                        sx={{
                          my: 0,
                          "& .MuiListItemText-primary": {
                            fontSize: "12px",
                            fontWeight: active ? 500 : 400,
                            color: "inherit",
                            letterSpacing: "0.01em",
                          },
                        }}
                      />
                    )}
                    {open &&
                      item.href === "/dashboard/contacts" &&
                      unread > 0 && (
                        <Box
                          sx={{
                            ml: "auto",
                            background: SB.accent,
                            color: SB.bg,
                            fontSize: "9px",
                            fontWeight: 700,
                            px: 0.75,
                            py: 0.1,
                            borderRadius: "10px",
                            lineHeight: "16px",
                            minWidth: "18px",
                            textAlign: "center",
                          }}
                        >
                          {unread}
                        </Box>
                      )}
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>
      </Box>
    ));

  const sidebarContent = (
    <Box
      sx={{
        width: drawerWidth,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: SB.bg,
        color: SB.itemTextActive,
        transition: "width 0.2s ease",
        overflow: "hidden",
      }}
    >
      {/* Logo / brand */}
      <Box
        sx={{
          px: 2.5,
          pt: 3,
          pb: 2.5,
          borderBottom: `1px solid ${SB.divider}`,
          minHeight: 80,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {/* Monogram — visible when collapsed too */}
        <Box
          sx={{
            width: 32,
            height: 32,
            border: `1px solid ${SB.accent}44`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: SB.accent,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "13px",
            letterSpacing: "0.05em",
            mb: open ? 1.5 : 0,
            flexShrink: 0,
          }}
        >
          RA
        </Box>

        {/* Name + sub — only when expanded */}
        {open && (
          <Box>
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#EAE4DB",
                letterSpacing: "0.02em",
                lineHeight: 1,
                fontFamily: "Open Sans, sans-serif",
              }}
            >
              Rushdi Ashique
            </Typography>
            <Typography
              sx={{
                fontSize: "8px",
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: SB.accent,
                mt: 0.5,
              }}
            >
              Admin Portal
            </Typography>
          </Box>
        )}
      </Box>

      {/* Nav */}
      <Box sx={{ flexGrow: 1, overflowY: "auto", py: 1 }}>
        {renderNavItems()}
      </Box>

      {/* User area */}
      <Box
        sx={{
          mt: "auto",
          borderTop: `1px solid ${SB.divider}`,
          p: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: open ? "flex-start" : "center",
          gap: 1.5,
        }}
      >
        {/* Avatar */}
        <Tooltip title={open ? "" : username || "Admin"} placement="right">
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: SB.avatarBg,
              border: `1px solid ${SB.avatarBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 600,
              color: SB.accent,
              flexShrink: 0,
              fontFamily: "Open Sans, sans-serif",
            }}
          >
            {username?.charAt(0)?.toUpperCase() || "A"}
          </Box>
        </Tooltip>

        {/* Name + role — only when expanded */}
        {open && (
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: 500,
                color: "#EAE4DB",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {username || "Admin"}
            </Typography>
            <Typography
              sx={{
                fontSize: "9px",
                color: "rgba(234,228,219,0.3)",
                letterSpacing: "0.04em",
              }}
            >
              Administrator
            </Typography>
          </Box>
        )}

        {/* Logout button */}
        {open && (
          <Tooltip title="Sign out">
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                color: "rgba(234,228,219,0.25)",
                "&:hover": { color: "rgba(234,228,219,0.6)" },
              }}
            >
              <LuLogOut size={14} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", background: "#F8F9FA" }}>
      <CssBaseline />
      {isDesktop ? (
        <Box
          component="nav"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            position: "fixed",
            height: "100vh",
            zIndex: theme.zIndex.drawer,
            backgroundColor: SB.bg,
            borderRight: `1px solid ${SB.border}`,
            transition: "width 0.2s ease",
            overflow: "hidden",
          }}
        >
          {sidebarContent}
        </Box>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: {
              width: EXPANDED_SIDEBAR_WIDTH,
              backgroundColor: SB.bg,
              borderRight: `1px solid ${SB.border}`,
              color: SB.itemTextActive,
              overflow: "hidden",
            },
          }}
        >
          {sidebarContent}
        </Drawer>
      )}

      <Box
        sx={{
          flexGrow: 1,
          ml: { lg: `${drawerWidth}px` },
          transition: "margin-left 0.3s ease",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Top bar */}
        <Box
          sx={{
            height: 56,
            background: "#fff",
            borderBottom: "1px solid #E8EBF0",
            display: "flex",
            alignItems: "center",
            px: 3.5,
            gap: 2,
            flexShrink: 0,
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          {/* Menu toggle — collapses sidebar on desktop, opens drawer on mobile */}
          <IconButton onClick={handleMenuToggle} size="small">
            <LuMenu size={18} />
          </IconButton>

          {/* View Live Site link */}
          <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1 }}>
            <Button
              component={Link}
              href="/"
              target="_blank"
              variant="outlined"
              size="small"
              startIcon={<LuExternalLink size={13} />}
              sx={{
                fontSize: "12px",
                color: "#374151",
                borderColor: "#E5E7EB",
                textTransform: "none",
                "&:hover": { borderColor: "#9E7A42", color: "#9E7A42" },
              }}
            >
              View Site
            </Button>
          </Box>
        </Box>

        {isPending && (
          <LinearProgress
            sx={{ height: 2, flexShrink: 0 }}
          />
        )}

        {/* Page content */}
        <Box
          component="main"
          sx={{ flex: 1, overflow: "auto", background: "#F8F9FA" }}
        >
          <main className={`${openFonts.className} dashboard__main`}>
            {children}
          </main>
        </Box>
      </Box>
    </Box>
  );
}
