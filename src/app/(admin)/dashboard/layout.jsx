import PersistentDrawerLeft from "@/components/Dashboard/Drawer/PersistentDrawerLeft";
import ThemeRegistry from "@/libs/ThemeRegistry/ThemeRegistry";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function DashBoardLayout({ children }) {
  const preview = process.env.DATA_MODE === "fixtures";
  const review = preview && process.env.REVIEW_DEMO === "1" && process.env.NODE_ENV === "production";
  const devLocked = !preview && process.env.NODE_ENV === "development" && process.env.ALLOW_DEV_WRITES !== "true";
  return (
    <ThemeRegistry>
      <PersistentDrawerLeft>
        {(preview || devLocked) && (
          <div
            role="status"
            style={{
              background: preview ? "#2f5b4e" : "#92400e",
              color: "#fff",
              padding: "10px 24px",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {review
              ? "Review preview — sample data only. Explore every screen; saving, uploads and deletions are switched off, and nothing here is connected to your real website."
              : preview
              ? "Preview mode — sample data in memory only. Nothing is saved to a database or Cloudinary; changes reset when the server restarts."
              : "Local development — saving is switched off to protect the live database. Use a development database and set ALLOW_DEV_WRITES=true to edit."}
          </div>
        )}
        {children}
      </PersistentDrawerLeft>
    </ThemeRegistry>
  );
}
