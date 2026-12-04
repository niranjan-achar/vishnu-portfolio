import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

try {
  await writeFile(".env.local", [
    "# Private server credentials. Replace the password here and restart to change it.",
    "PORTFOLIO_ADMIN_PASSWORD=" + randomBytes(20).toString("base64url"),
    "PORTFOLIO_SESSION_KEY=" + randomBytes(48).toString("hex"),
    ""
  ].join("\n"), { flag: "wx", mode: 0o600 });
  console.log("Admin credentials created in .env.local. Keep this file private.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Existing .env.local preserved. Use its PORTFOLIO_ADMIN_PASSWORD to sign in.");
}
