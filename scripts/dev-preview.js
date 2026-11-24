/* eslint-disable no-console */
// Start the site in PREVIEW mode: sample data in memory, no database, no
// Cloudinary, no real emails. Works on Windows, macOS and Linux.
//   npm run dev:preview      → http://localhost:3000  (dashboard: /login → "Enter preview dashboard")
const { spawn } = require("node:child_process");

const env = {
  ...process.env,
  DATA_MODE: "fixtures",
  NEXT_PUBLIC_UPLOAD_MODE: "local",
  EMAIL_TRANSPORT: "json",
  TOKEN_SECRET: process.env.TOKEN_SECRET || "local-preview-only-secret",
  NEXT_TELEMETRY_DISABLED: "1",
};
// Never let a preview run reach a real database, even if .env has one.
env.MONGODB_URI = ""; // blocks .env from supplying one (Next never overrides set variables)

const port = process.argv[2] || process.env.PORT || "3000";
console.log(`\nPreview mode — sample data only. Open http://localhost:${port}\n`);
const child = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "dev", "-p", port], { stdio: "inherit", env, shell: process.platform === "win32" });
child.on("exit", (code) => process.exit(code ?? 0));
