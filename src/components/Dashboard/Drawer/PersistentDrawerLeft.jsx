"use client";

import LogoutButton from "@/components/Shared/LogoutButton/LogoutButton";
import { drawerData } from "@/constants";
import { open as openFonts } from "@/constants/fonts";
import { userData } from "@/service/userData";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import CssBaseline from "@mui/material/CssBaseline";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { LuChevronsLeft, LuChevronsRight, LuMenu, LuSearch, LuSparkles } from "react-icons/lu";

const EXPANDED_SIDEBAR_WIDTH = 248;
const COLLAPSED_SIDEBAR_WIDTH = 84;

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
  const [isPending, startTransition] = React.useTransition();

  const collapsed = isDesktop ? !expanded : false;
  const drawerWidth = collapsed ? COLLAPSED_SIDEBAR_WIDTH : EXPANDED_SIDEBAR_WIDTH;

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

  const renderNavItems = () =>
    drawerData.map((section) => (
      <Box key={section.title} sx={{ mb: 3 }}>
        {!collapsed && (
          <Typography
            variant="overline"
            sx={{
              display: "block",
              color: "rgba(148,163,184,0.85)",
              letterSpacing: 1,
              fontWeight: 600,
              mb: 1,
            }}
          >
            {section.title}
          </Typography>
        )}
        <List disablePadding>
          {section.items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Tooltip
                key={item.href}
                title={collapsed ? item.text : ""}
                placement="right"
              >
                <ListItem disablePadding sx={{ mb: 1 }}>
                  <ListItemButton
                    onClick={() => handleNavigate(item.href)}
                    selected={active}
                    sx={{
                      borderRadius: "16px",
                      py: 1.15,
                      px: collapsed ? 1.2 : 1.8,
                      transition: "all 0.25s ease",
                      bgcolor: active
                        ? "rgba(59,130,246,0.18)"
                        : "transparent",
                      color: active
                        ? "#f8fafc"
                        : "rgba(226,232,240,0.78)",
                      "&:hover": {
                        bgcolor: "rgba(59,130,246,0.2)",
                        color: "#f8fafc",
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: collapsed ? 0 : 2,
                        justifyContent: "center",
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: "12px",
                          background: active
                            ? "linear-gradient(135deg, rgba(59,130,246,1) 0%, rgba(59,130,246,0.65) 100%)"
                            : "rgba(15,23,42,0.5)",
                          color: active
                            ? "#ffffff"
                            : "rgba(226,232,240,0.75)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.icon}
                      </Box>
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primaryTypographyProps={{
                          fontWeight: active ? 600 : 500,
                        }}
                        primary={item.text}
                      />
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
        background:
          "linear-gradient(180deg, rgba(15,23,42,0.97) 0%, rgba(30,64,175,0.82) 100%)",
        color: "#e2e8f0",
      }}
    >
      <Box
        sx={{
          px: collapsed ? 2 : 3,
          py: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ flexGrow: 1 }}
          justifyContent={collapsed ? "center" : "flex-start"}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: "12px",
              background:
                "linear-gradient(135deg, rgba(59,130,246,0.85) 0%, rgba(96,165,250,0.65) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0b1120",
            }}
          >
            <LuSparkles size={18} />
          </Box>
          {!collapsed && (
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Rushdi Admin
              </Typography>
              <Typography
                variant="caption"
                color="rgba(226,232,240,0.65)"
                fontWeight={500}
              >
                Creative control center
              </Typography>
            </Box>
          )}
        </Stack>
        {isDesktop && (
          <Tooltip
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            placement="right"
          >
            <IconButton
              onClick={() => setExpanded((prev) => !prev)}
              sx={{ color: "#cbd5f5" }}
            >
              {collapsed ? <LuChevronsRight /> : <LuChevronsLeft />}
            </IconButton>
          </Tooltip>
        )}
      </Box>
      <Divider
        sx={{
          borderColor: "rgba(148,163,184,0.25)",
          mx: collapsed ? 2 : 3,
        }}
      />
      <Box
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          mt: 2,
          px: collapsed ? 1.5 : 3,
        }}
      >
        {renderNavItems()}
      </Box>
      <Box sx={{ px: collapsed ? 1.5 : 3, pb: 3 }}>
        {!collapsed && (
          <Typography
            variant="caption"
            color="rgba(148,163,184,0.7)"
            sx={{ display: "block", textAlign: "center" }}
          >
            Secured admin workspace
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(2,6,23,0.94) 45%, rgba(15,23,42,0.98) 100%)",
      }}
    >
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
              background:
                "linear-gradient(180deg, rgba(15,23,42,0.97) 0%, rgba(30,64,175,0.82) 100%)",
              color: "#e2e8f0",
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
        }}
      >
        <Box
          component="header"
          sx={{
            position: "sticky",
            top: 0,
            zIndex: (theme) => theme.zIndex.appBar,
            borderBottom: "1px solid rgba(148,163,184,0.18)",
            background:
              "linear-gradient(120deg, rgba(15,23,42,0.92), rgba(37, 99, 235, 0.35))",
            backdropFilter: "blur(20px)",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            useFlexGap
            sx={{
              px: { xs: 1.5, md: 3 },
              py: { xs: 1, md: 1.4 },
              flexWrap: { xs: "wrap", md: "nowrap" },
              width: "100%",
              justifyContent: "flex-start",
              columnGap: { xs: 1.25, md: 2 },
              rowGap: { xs: 1, md: 0 },
            }}
          >
            <IconButton
              onClick={() => {
                if (isDesktop) {
                  setExpanded((prev) => !prev);
                } else {
                  setMobileOpen(true);
                }
              }}
              sx={{ color: "#f8fafc", flexShrink: 0 }}
            >
              <LuMenu size={20} />
            </IconButton>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexGrow: 1,
                minWidth: 0,
              }}
            >
              <Typography variant="h6" fontWeight={700} color="#f8fafc">
                Admin Dashboard
              </Typography>
              <Chip
                label="Live"
                size="small"
                sx={{
                  bgcolor: "rgba(59,130,246,0.2)",
                  color: "#dbeafe",
                  borderRadius: "999px",
                  fontWeight: 600,
                }}
              />
            </Box>
            <Box sx={{ flexGrow: 1, display: { xs: "none", md: "block" } }}>
              <Paper
                component="form"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  px: 2,
                  py: 0.5,
                  borderRadius: "16px",
                  maxWidth: 360,
                  backgroundColor: alpha("#0f172a", 0.45),
                  border: "1px solid rgba(148,163,184,0.25)",
                  color: "#e2e8f0",
                }}
              >
                <LuSearch size={18} style={{ opacity: 0.7 }} />
                <InputBase
                  placeholder="Search modules..."
                  sx={{ ml: 1.5, flex: 1, color: "#e2e8f0" }}
                />
              </Paper>
            </Box>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{
                width: { xs: "100%", md: "auto" },
                justifyContent: { xs: "flex-end", md: "flex-start" },
                flexShrink: 0,
                ml: { xs: 0, md: 1.5 },
                flexWrap: "wrap",
                rowGap: 1,
              }}
            >
              <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "right" }}>
                <Typography variant="subtitle2" color="#f8fafc" fontWeight={600}>
                  {user?.username || "Administrator"}
                </Typography>
                <Typography variant="caption" color="rgba(226,232,240,0.65)">
                  Welcome back
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: "rgba(59,130,246,0.6)",
                  color: "#fff",
                  width: 36,
                  height: 36,
                  fontWeight: 600,
                }}
              >
                {user?.username?.[0]?.toUpperCase() || "A"}
              </Avatar>
              <LogoutButton />
            </Stack>
          </Stack>
          {isPending && (
            <LinearProgress
              color="secondary"
              sx={{ height: 2, borderRadius: 999, bgcolor: "rgba(15,23,42,0.4)" }}
            />
          )}
        </Box>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 3, md: 4 },
            background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
            minHeight: { xs: "calc(100vh - 120px)", lg: "100%" },
            color: "#0f172a",
          }}
        >
          <main className={`${openFonts.className} dashboard__main`}>
            {children}
          </main>
        </Box>
      </Box>
    </Box>
  );
}
