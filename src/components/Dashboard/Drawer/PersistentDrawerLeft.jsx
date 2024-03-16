"use client";

import LogoutButton from "@/components/Shared/LogoutButton/LogoutButton";
import { drawerData } from "@/constants";
import { open as openFonts } from "@/constants/fonts";
import { userData } from "@/service/userData";
import MuiAppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Divider from "@mui/material/Divider";
import MuiDrawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { styled, useTheme } from "@mui/material/styles";
import Link from "next/link";
import * as React from "react";
import { AiOutlineMenu } from "react-icons/ai";
import { FaChevronLeft } from "react-icons/fa";
import { FaCircleChevronRight } from "react-icons/fa6";

const drawerWidth = 240;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

export default function PersistentDrawerLeft({ children }) {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [openParents, setOpenParents] = React.useState([]);
  const [activeIndex, setActiveIndex] = React.useState(null);
  const [user, setUser] = React.useState(null);

  const fetchUser = async () => {
    try {
      const res = await userData();
      setUser(res?.data);
    } catch (error) {
      console.log(error);
    }
  };
  React.useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const handleParentClick = (parentIndex) => {
    const newOpenParents = [...openParents];

    if (newOpenParents.includes(parentIndex)) {
      // If the parent is already open, close it
      const index = newOpenParents.indexOf(parentIndex);
      newOpenParents.splice(index, 1);
    } else {
      // If the parent is closed, open it
      newOpenParents.splice(0, newOpenParents.length, parentIndex);
    }

    setOpenParents(newOpenParents);
    setActiveIndex(parentIndex);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar sx={{ zIndex: 5 }} position="fixed" open={open}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            sx={{
              marginRight: 5,
              width: 40,
              height: 40,
              ...(open && { display: "none" }),
            }}
          >
            <AiOutlineMenu />
          </IconButton>
          <Typography
            variant={"h6"}
            sx={{
              display: "flex",
              flexGrow: 1,
              alignItems: "center",
              textTransform: "uppercase",
              gap: 1,
              justifyContent: "space-between",
            }}
            noWrap
            component="div"
          >
            <span>Welcome {user?.username}</span>
            <LogoutButton />
          </Typography>
        </Toolbar>
      </AppBar>
      <Drawer sx={{ zIndex: 1 }} variant="permanent" open={open}>
        <DrawerHeader>
          <IconButton
            sx={{ width: "fit-content " }}
            onClick={handleDrawerClose}
          >
            {theme.direction === "rtl" ? (
              <FaCircleChevronRight />
            ) : (
              <FaChevronLeft />
            )}
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List onMouseEnter={handleDrawerOpen} onMouseLeave={handleDrawerClose}>
          {drawerData.map((item, parentIndex) => (
            <React.Fragment key={item.href}>
              <ListItem disablePadding sx={{ display: "block" }}>
                <ListItemButton
                  LinkComponent={Link}
                  href={item.href}
                  onClick={() => handleParentClick(parentIndex)}
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? "initial" : "center",
                    px: 2.5,
                    backgroundColor:
                      activeIndex === parentIndex ? "#e0e0e0" : "transparent",
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 3 : "auto",
                      justifyContent: "center",
                    }}
                  >
                    {item.icons}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    sx={{ opacity: open ? 1 : 0 }}
                  />
                </ListItemButton>
              </ListItem>

              {item.children && openParents.includes(parentIndex) && (
                <List sx={{ paddingLeft: theme.spacing(4) }}>
                  {item.children.map((child, childIndex) => (
                    <ListItem
                      key={childIndex}
                      disablePadding
                      sx={{ display: "block" }}
                    >
                      <ListItemButton
                        component={Link}
                        href={child.href}
                        sx={{
                          minHeight: 48,
                          justifyContent: "initial",
                          px: 0,
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 0,
                            mr: "10px",
                            justifyContent: "center",
                          }}
                        >
                          {child.icons}
                        </ListItemIcon>
                        <ListItemText primary={child.text} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              )}
            </React.Fragment>
          ))}
        </List>
        <Divider />
      </Drawer>
      <Box
        component="main"
        sx={{ width: "100%", flexGrow: 1, overflow: "hidden" }}
      >
        <DrawerHeader />
        <main className={`${openFonts.className} dashboard__main`}>
          {children}
        </main>
      </Box>
    </Box>
  );
}
