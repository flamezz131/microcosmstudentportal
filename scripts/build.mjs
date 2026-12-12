/** npm run build: builds the three apps into dist/, dist-mentor/ and dist-admin/. Host each one on its own address. */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const portal of ["student", "mentor", "admin"]) {
  const { status } = spawnSync(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "build"], { cwd: root, stdio: "inherit", env: { ...process.env, PORTAL: portal } });
  if (status !== 0) process.exit(status ?? 1);
}
