/* eslint-disable no-console */
/**
 * One-time admin user seed script.
 *
 *   node scripts/create-users.js   (or: npm run create-users)
 *
 * Creates both admin accounts if they don't already exist. Run once after
 * deploy, then both users should immediately set real passwords via
 * /forgot-password — never keep the temporary passwords in production.
 */

// Load .env.local first (as documented), fall back to .env.
require("dotenv").config({ path: ".env.local" });
require("dotenv").config({ path: ".env" });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    username: String,
    email: String,
    password: String,
    isAdmin: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const User = mongoose.models?.User || mongoose.model("User", UserSchema);

const USERS = [
  {
    username: "rushdi",
    email: "rushdi.ashique@gmail.com",
    password: "ChangeMe123!", // Rushdi resets via email
  },
  {
    username: "jobayer",
    email: "jobayer1007@gmail.com",
    password: "ChangeMe456!", // you reset via email
  },
];

async function createUsers() {
  const dbName = process.env.MONGODB_DB_NAME || "photographyTestDb"; // same DB as the app
  require("./_guard").requireDbConfirmation(dbName);
  await mongoose.connect(process.env.MONGODB_URI, { dbName });
  console.log("Connected to DB");

  for (const u of USERS) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`✓ ${u.username} already exists — skipped`);
      continue;
    }
    const hash = await bcrypt.hash(u.password, 10);
    await User.create({ ...u, password: hash });
    console.log(`✓ Created ${u.username} (${u.email})`);
  }

  console.log("\nDone. Both users should now log in and");
  console.log("reset their passwords via /forgot-password");
  await mongoose.disconnect();
}

createUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
