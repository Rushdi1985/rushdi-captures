/* eslint-disable no-console */
// Safety guard for scripts that WRITE to MongoDB.
// The audit found the local .env pointing at the live database, and seed data
// reached the public site. Every write script now requires an explicit
// confirmation naming the exact database, e.g.:
//   npm run seed -- --confirm-db=rushdi-dev
function requireDbConfirmation(dbName) {
  const arg = process.argv.find((a) => a.startsWith("--confirm-db="));
  const confirmed = arg ? arg.split("=")[1] : "";
  if (confirmed !== dbName) {
    console.error(
      `\nRefusing to write: this script would modify database "${dbName}".\n` +
        `If (and only if) this is a development/staging database, re-run with:\n` +
        `  --confirm-db=${dbName}\n`
    );
    process.exit(2);
  }
}
module.exports = { requireDbConfirmation };
