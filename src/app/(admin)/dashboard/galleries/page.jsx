import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import GalleryAdminCard from "@/components/Dashboard/Galleries/GalleryAdminCard";
import EmptyState from "@/components/Shared/EmptyState/EmptyState";
import { getGalleries } from "@/service/storiesData";
import { Button, Container, Grid, Stack } from "@mui/material";
import Link from "next/link";
import { LuSparkles } from "react-icons/lu";

export const revalidate = 0;

const DashboardGalleyPage = async ({ searchParams }) => {
  const size = Number(searchParams?.size) || 9;
  const page = Number(searchParams?.page) || 1;
  const { data = [], count = 0 } = (await getGalleries(null, page, size)) ?? {};
  const hasNext = page * size < count;
  const hasPrev = page > 1;

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title="Curate Your Galleries"
        subtitle="Build immersive experiences for your visitors. Add galleries, manage albums, and keep your portfolio refreshed with the latest stories."
        action={
          <Button
            component={Link}
            href="/dashboard/galleries/add"
            variant="contained"
            size="large"
            sx={{ borderRadius: 999, textTransform: "none", px: 3 }}
            startIcon={<LuSparkles size={18} />}
          >
            New gallery
          </Button>
        }
      />

      {data.length === 0 ? (
        <EmptyState
          title="No galleries added yet"
          description="Create your first gallery to start organising albums and stories. You can always edit or reorder them later."
          actionLabel="Create a gallery"
          actionHref="/dashboard/galleries/add"
          icon={<LuSparkles />}
        />
      ) : (
        <>
          <Grid container spacing={3}>
            {data.map((item) => (
              <Grid item xs={12} sm={6} lg={4} key={item._id}>
                <GalleryAdminCard gallery={item} />
              </Grid>
            ))}
          </Grid>

          {(hasPrev || hasNext) && (
            <Stack
              direction="row"
              spacing={2}
              justifyContent="center"
              alignItems="center"
              sx={{ mt: 5 }}
            >
              <Button
                component={Link}
                href={`/dashboard/galleries?page=${Math.max(page - 1, 1)}&size=${size}`}
                variant="outlined"
                disabled={!hasPrev}
                sx={{ textTransform: "none", borderRadius: 999 }}
              >
                Previous
              </Button>
              <Button
                component={Link}
                href={`/dashboard/galleries?page=${page + 1}&size=${size}`}
                variant="contained"
                disabled={!hasNext}
                sx={{ textTransform: "none", borderRadius: 999 }}
              >
                Next page
              </Button>
            </Stack>
          )}
        </>
      )}
    </Container>
  );
};

export default DashboardGalleyPage;
