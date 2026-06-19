"use client";

import {
  Box,
  Button,
  Card,
  Chip,
  Grid,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LuCamera,
  LuExternalLink,
  LuImage,
  LuMail,
  LuPlus,
  LuScroll,
  LuSettings,
} from "react-icons/lu";
import "./DashboardHomePage.css";

const timeOfDay = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
};

const DashboardHomePage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats", {
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setStats(d.data);
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: "Galleries",
      value: stats?.galleries ?? "—",
      icon: <LuImage />,
      href: "/dashboard/galleries",
      color: "#0f172a",
    },
    {
      label: "Stories",
      value: stats?.stories ?? "—",
      icon: <LuScroll />,
      href: "/dashboard/stories",
      color: "#0f172a",
    },
    {
      label: "Photographs",
      value: stats?.photos ?? "—",
      icon: <LuCamera />,
      href: "/dashboard/galleries",
      color: "#0f172a",
    },
    {
      label: "Unread Messages",
      value: stats?.unreadContacts ?? "—",
      icon: <LuMail />,
      href: "/dashboard/contacts",
      color: stats?.unreadContacts > 0 ? "#9E7A42" : "#0f172a",
      highlight: stats?.unreadContacts > 0,
    },
  ];

  const quickActions = [
    { label: "Add Gallery", href: "/dashboard/galleries/add", icon: <LuPlus /> },
    { label: "Add Story", href: "/dashboard/stories/add", icon: <LuPlus /> },
    {
      label: "View Live Site",
      href: "/",
      target: "_blank",
      icon: <LuExternalLink />,
    },
    { label: "Site Settings", href: "/dashboard/settings", icon: <LuSettings /> },
  ];

  const setupSteps = [
    {
      id: "settings",
      title: "Complete your profile",
      desc: "Add your phone number, email, location, and social media links so visitors can reach you.",
      href: "/dashboard/settings",
      cta: "Go to Settings",
      done: !!(stats?.settings?.phone && stats?.settings?.email),
    },
    {
      id: "hero",
      title: "Set your hero banner",
      desc: "Upload your most powerful photo as the homepage background. This is the first thing every visitor sees.",
      href: "/dashboard/hero",
      cta: "Update Hero Banner",
      done: !!stats?.heroHasPhoto,
    },
    {
      id: "about",
      title: "Write your About section",
      desc: "Tell your story. Clients hire photographers they feel they know — your bio builds that connection.",
      href: "/dashboard/about",
      cta: "Edit About Page",
      done: !!stats?.aboutHasText,
    },
    {
      id: "gallery",
      title: "Create your first gallery",
      desc: "Go to Galleries → New Gallery → set a category (e.g. Portraits) → then add an Album → then upload photos into it.",
      href: "/dashboard/galleries",
      cta: "Add a Gallery",
      done: (stats?.galleries || 0) > 0,
    },
    {
      id: "story",
      title: "Publish your first story",
      desc: "Stories are your showcase pieces — a title, a few paragraphs, and your best photos from that session.",
      href: "/dashboard/stories/add",
      cta: "Write a Story",
      done: (stats?.stories || 0) > 0,
    },
    {
      id: "featured",
      title: "Feature a story on the homepage",
      desc: 'One story appears prominently on your homepage. Go to Stories, find your best one, and mark it as "Home Featured".',
      href: "/dashboard/stories",
      cta: "Set Featured Story",
      done: !!stats?.featuredStory,
    },
    {
      id: "testimonial",
      title: "Add a client testimonial",
      desc: "Reviews from real clients build trust. Add at least one with the client's name and a star rating.",
      href: "/dashboard/reviews",
      cta: "Add Testimonial",
      done: (stats?.reviews || 0) > 0,
    },
  ];

  const completedCount = setupSteps.filter((s) => s.done).length;
  const allDone = completedCount === setupSteps.length;
  const nextStep = setupSteps.find((s) => !s.done);

  return (
    <Box>
      {/* A — Welcome header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 300, color: "#0f172a", mb: 0.5 }}
        >
          Good {timeOfDay()}, Rushdi.
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          Here&apos;s what&apos;s happening with your site today.
        </Typography>
      </Box>

      {/* B — Stat cards row */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {statCards.map((card) => (
          <Grid item xs={6} md={3} key={card.label}>
            <Card
              component={Link}
              href={card.href}
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: card.highlight
                  ? "1px solid rgba(158,122,66,0.4)"
                  : "1px solid rgba(0,0,0,0.06)",
                background: card.highlight
                  ? "rgba(158,122,66,0.06)"
                  : "#fff",
                textDecoration: "none",
                display: "block",
                transition: "box-shadow 0.2s",
                "&:hover": { boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 300,
                      color: card.color,
                      lineHeight: 1,
                      mb: 0.5,
                    }}
                  >
                    {loading ? "—" : card.value}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      color: "#94a3b8",
                      fontSize: "10px",
                    }}
                  >
                    {card.label}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    color: card.color,
                    opacity: 0.4,
                    fontSize: "20px",
                    mt: 0.5,
                  }}
                >
                  {card.icon}
                </Box>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* B2 — Getting Started checklist (hidden once all steps complete) */}
      {stats && !allDone && (
        <Card
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 3,
            border: "1px solid rgba(158,122,66,0.25)",
            background: "rgba(158,122,66,0.03)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              p: 3,
              pb: 2,
              borderBottom: "1px solid rgba(158,122,66,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "#9E7A42",
                  letterSpacing: "0.15em",
                  fontSize: "10px",
                }}
              >
                Getting Started
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151", mt: 0.25 }}>
                {completedCount} of {setupSteps.length} steps complete
              </Typography>
            </Box>
            {/* Progress bar */}
            <Box sx={{ width: 120 }}>
              <LinearProgress
                variant="determinate"
                value={(completedCount / setupSteps.length) * 100}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  background: "rgba(158,122,66,0.15)",
                  "& .MuiLinearProgress-bar": {
                    background: "#9E7A42",
                    borderRadius: 3,
                  },
                }}
              />
            </Box>
          </Box>

          {/* Steps */}
          <Box sx={{ p: 2 }}>
            {setupSteps.map((step, index) => (
              <Box
                key={step.id}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 2,
                  p: 1.5,
                  borderRadius: 2,
                  mb: 0.5,
                  background:
                    step === nextStep
                      ? "rgba(158,122,66,0.06)"
                      : "transparent",
                  border:
                    step === nextStep
                      ? "1px solid rgba(158,122,66,0.15)"
                      : "1px solid transparent",
                  opacity: step.done ? 0.55 : 1,
                }}
              >
                {/* Step number / check */}
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    mt: 0.25,
                    background: step.done ? "#9E7A42" : "rgba(158,122,66,0.1)",
                    border: step.done
                      ? "none"
                      : "1px solid rgba(158,122,66,0.3)",
                    color: step.done ? "#fff" : "#9E7A42",
                    fontSize: step.done ? "14px" : "11px",
                    fontWeight: 600,
                  }}
                >
                  {step.done ? "✓" : index + 1}
                </Box>

                {/* Content */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: step === nextStep ? 600 : 500,
                      color: step.done ? "#9CA3AF" : "#111827",
                      textDecoration: step.done ? "line-through" : "none",
                      mb: 0.25,
                    }}
                  >
                    {step.title}
                  </Typography>
                  {!step.done && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#6B7280",
                        lineHeight: 1.6,
                        display: "block",
                      }}
                    >
                      {step.desc}
                    </Typography>
                  )}
                </Box>

                {/* CTA — only for next step */}
                {step === nextStep && (
                  <Button
                    component={Link}
                    href={step.href}
                    size="small"
                    variant="contained"
                    sx={{
                      flexShrink: 0,
                      background: "#9E7A42",
                      color: "#fff",
                      fontSize: "11px",
                      textTransform: "none",
                      fontWeight: 500,
                      borderRadius: 2,
                      px: 2,
                      "&:hover": { background: "#7A5E30" },
                      boxShadow: "none",
                    }}
                  >
                    {step.cta} →
                  </Button>
                )}
              </Box>
            ))}
          </Box>
        </Card>
      )}

      {/* C — Two-column section: Quick Actions + Homepage Status */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              border: "1px solid rgba(0,0,0,0.06)",
              background: "#fff",
              height: "100%",
            }}
          >
            <Typography
              variant="overline"
              sx={{
                color: "#9E7A42",
                letterSpacing: "0.15em",
                mb: 2,
                display: "block",
                fontSize: "10px",
              }}
            >
              Quick Actions
            </Typography>
            <Stack spacing={1.5}>
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  component={Link}
                  href={action.href}
                  target={action.target}
                  variant="outlined"
                  startIcon={action.icon}
                  fullWidth
                  sx={{
                    justifyContent: "flex-start",
                    borderColor: "rgba(0,0,0,0.1)",
                    color: "#374151",
                    borderRadius: 2,
                    textTransform: "none",
                    fontSize: "13px",
                    fontWeight: 400,
                    "&:hover": {
                      borderColor: "#9E7A42",
                      color: "#9E7A42",
                      background: "rgba(158,122,66,0.04)",
                    },
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </Stack>
          </Card>
        </Grid>

        {/* Homepage Status */}
        <Grid item xs={12} md={8}>
          <Card
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              border: "1px solid rgba(0,0,0,0.06)",
              background: "#fff",
              height: "100%",
            }}
          >
            <Typography
              variant="overline"
              sx={{
                color: "#9E7A42",
                letterSpacing: "0.15em",
                mb: 2,
                display: "block",
                fontSize: "10px",
              }}
            >
              Homepage Status
            </Typography>

            {/* Featured Story */}
            <Box sx={{ mb: 2, pb: 2, borderBottom: "1px solid #f1f5f9" }}>
              <Typography
                variant="caption"
                sx={{ color: "#94a3b8", display: "block", mb: 0.5 }}
              >
                Featured Story
              </Typography>
              {stats?.featuredStory ? (
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                >
                  {stats.featuredStory.featured1 && (
                    <Box
                      component="img"
                      src={stats.featuredStory.featured1}
                      alt={stats.featuredStory.title}
                      sx={{
                        width: 48,
                        height: 34,
                        objectFit: "cover",
                        borderRadius: 1,
                      }}
                    />
                  )}
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {stats.featuredStory.title}
                    </Typography>
                    <Link
                      href="/dashboard/stories"
                      style={{ fontSize: "11px", color: "#9E7A42" }}
                    >
                      Change featured →
                    </Link>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: "#f59e0b" }}>
                  No story is set as featured.
                  <Link
                    href="/dashboard/stories"
                    style={{ color: "#9E7A42", marginLeft: 6 }}
                  >
                    Set one →
                  </Link>
                </Typography>
              )}
            </Box>

            {/* Recent Galleries */}
            <Typography
              variant="caption"
              sx={{ color: "#94a3b8", display: "block", mb: 1 }}
            >
              Recently Added Galleries
            </Typography>
            <Stack spacing={1}>
              {stats?.recentGalleries?.length > 0 ? (
                stats.recentGalleries.map((g) => (
                  <Box
                    key={g._id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      py: 0.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 26,
                        borderRadius: 1,
                        background: g.coverImage
                          ? `url(${g.coverImage}) center/cover`
                          : "#e2e8f0",
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ flex: 1, fontSize: "13px" }}
                    >
                      {g.title}
                    </Typography>
                    <Chip
                      label={g.category || "other"}
                      size="small"
                      sx={{ fontSize: "10px", height: 20 }}
                    />
                  </Box>
                ))
              ) : (
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  No galleries yet.
                </Typography>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* D — Recent contacts table */}
      {stats?.recentContacts?.length > 0 && (
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid rgba(0,0,0,0.06)",
            background: "#fff",
          }}
        >
          <Box
            sx={{
              p: 3,
              pb: 1.5,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="overline"
              sx={{
                color: "#9E7A42",
                letterSpacing: "0.15em",
                fontSize: "10px",
              }}
            >
              Unread Messages
            </Typography>
            <Button
              component={Link}
              href="/dashboard/contacts"
              size="small"
              sx={{
                fontSize: "11px",
                color: "#9E7A42",
                textTransform: "none",
              }}
            >
              View all →
            </Button>
          </Box>
          <Table size="small">
            <TableBody>
              {stats.recentContacts.map((c) => (
                <TableRow key={c._id} hover>
                  <TableCell sx={{ py: 1.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {c.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      {c.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{c.subject}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      {new Date(c.createdAt).toLocaleDateString("en-CA")}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </Box>
  );
};

export default DashboardHomePage;
