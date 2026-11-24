"use client";

import EmptyState from "@/components/Shared/EmptyState/EmptyState";
import {
  Grid,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { LuSearch, LuSparkles } from "react-icons/lu";
import StoryAdminCard from "./StoryAdminCard";

const StoriesBoard = ({ stories = [] }) => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredStories = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return stories.filter((story) => {
      const matchesQuery =
        !needle ||
        story?.title?.toLowerCase().includes(needle) ||
        story?.location?.toLowerCase().includes(needle) ||
        story?.description1?.toLowerCase().includes(needle);

      const matchesFeatured =
        filter === "all" ||
        (filter === "featured" && story?.homeFeatured) ||
        (filter === "standard" && !story?.homeFeatured);

      return matchesQuery && matchesFeatured;
    });
  }, [stories, query, filter]);

  return (
    <Stack spacing={4}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
      >
        <TextField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by title, location, or description..."
          InputProps={{
            startAdornment: <LuSearch size={18} style={{ marginRight: 8 }} />,
          }}
          sx={{ width: { xs: "100%", md: 360 } }}
        />
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={(_, value) => value && setFilter(value)}
          size="small"
          sx={{ borderRadius: 999 }}
        >
          <ToggleButton value="all" sx={{ textTransform: "none" }}>
            All stories
          </ToggleButton>
          <ToggleButton value="featured" sx={{ textTransform: "none" }}>
            Homepage
          </ToggleButton>
          <ToggleButton value="standard" sx={{ textTransform: "none" }}>
            Archives
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {filteredStories.length === 0 ? (
        <EmptyState
          title="No stories match your filters"
          description="Try adjusting the search or filter to find the story you're looking for."
          icon={<LuSparkles />}
        />
      ) : (
        <>
          <Typography variant="body2" color="text.secondary">
            Showing {filteredStories.length} story
            {filteredStories.length === 1 ? "" : "ies"}
          </Typography>
          <Grid container spacing={3}>
            {filteredStories.map((story) => (
              <Grid item xs={12} sm={6} lg={4} key={story._id}>
                <StoryAdminCard story={story} />
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Stack>
  );
};

export default StoriesBoard;
