/**
 * npm run portal: starts the whole portal on this computer, with one command.
 *   1. finds Python with the backend packages (or makes backend/.venv and installs them)
 *   2. brings the database up to date, and loads the Amplified Track list when it is empty
 *   3. runs the API (port 8000, or the next free one) and the three web apps:
 *      student portal and public website on 5173, mentor portal on 5174, admin portal on 5175
 * backend/.env names the database. When that is the one in docker-compose.yml (port 5433), it is started
 * first; Docker Desktop must be running. Without backend/.env a local SQLite file is used, in demo mode.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { connect } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const backend = join(root, "backend");
const win = process.platform === "win32";
const venv = join(backend, ".venv", win ? "Scripts/python.exe" : "bin/python");
const env = { ...process.env, PYTHONUTF8: "1" };
if (!existsSync(join(backend, ".env"))) {
  env.DATABASE_URL ??= "sqlite:///./portal.db";
  env.DEMO_MODE ??= "true";
}

const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};
const ready = ([cmd, ...args]) => spawnSync(cmd, [...args, "-c", "import fastapi, sqlalchemy, alembic, jwt, bcrypt, uvicorn, multipart, pydantic_settings"], { stdio: "ignore" }).status === 0;
const modern = ([cmd, ...args]) => spawnSync(cmd, [...args, "-c", "import sys; sys.exit(sys.version_info < (3, 11))"], { stdio: "ignore" }).status === 0;

/** Something already answers on this port. Connecting is reliable on Windows, where two programs can share a port. */
const inUse = (port) =>
  new Promise((done) => {
    const s = connect({ port, host: "127.0.0.1", timeout: 1000 });
    const end = (v) => (s.destroy(), done(v));
    s.on("connect", () => end(true)).on("error", () => end(false)).on("timeout", () => end(false));
  });

const apps = { student: 5173, mentor: 5174, admin: 5175 };
for (const port of Object.values(apps)) if (await inUse(port)) stop(`Port ${port} is in use. The portal, or another web app, is already running. Stop it first.`);
env.CORS_ORIGINS = Object.values(apps).flatMap((port) => [`http://127.0.0.1:${port}`, `http://localhost:${port}`]).join(",");
let apiPort = 8000;
while (await inUse(apiPort)) apiPort += 1;

const candidates = [[venv], ...(win ? [["py", "-3.11"], ["py", "-3.12"], ["py", "-3.13"], ["py", "-3"]] : []), ["python3"], ["python"]];
let python = candidates.find(ready);
if (!python) {
  const base = candidates.slice(1).find(modern);
  if (!base) stop("Python 3.11 or newer is needed. Install it from python.org, then run this again.");
  console.log("Setting up the backend packages in backend/.venv. This happens once.");
  const steps = [
    [base[0], [...base.slice(1), "-m", "venv", join(backend, ".venv")]],
    [venv, ["-m", "pip", "install", "-q", "-r", "requirements.txt"]],
  ];
  for (const [cmd, args] of steps) if (spawnSync(cmd, args, { cwd: backend, stdio: "inherit" }).status !== 0) stop("The backend packages could not be installed.");
  python = [venv];
}

const settings = existsSync(join(backend, ".env")) ? readFileSync(join(backend, ".env"), "utf8") : "";
if (/^DATABASE_URL=.*(127\.0\.0\.1|localhost):5433\//m.test(settings) && !env.DATABASE_URL) {
  console.log("Starting PostgreSQL in Docker.");
  if (spawnSync("docker", ["compose", "up", "-d", "--wait", "db"], { cwd: root, stdio: "inherit" }).status !== 0) stop("The database did not start. Open Docker Desktop, wait until it is running, then try again.");
}

const [cmd, ...pre] = python;
const prepare = (...args) => spawnSync(cmd, [...pre, "-m", ...args], { cwd: backend, env, stdio: "inherit" }).status === 0;
if (!prepare("alembic", "upgrade", "head")) stop("The database could not be prepared. Check DATABASE_URL in backend/.env.");
if (!prepare("app.load_track", "--if-empty")) stop("The Amplified Track list could not be loaded.");

const children = [];
const shutdown = (code = 0) => {
  for (const c of children) c.kill();
  process.exit(code);
};
const start = (name, command, args, options) => {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  child.on("exit", (code) => {
    console.log(`The ${name} stopped. Any reason is shown above.`);
    shutdown(code ?? 1);
  });
  children.push(child);
};
process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());

start("API", cmd, [...pre, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", String(apiPort)], { cwd: backend, env });
for (let i = 0; !(await inUse(apiPort)); i += 1) {
  if (i > 120) {
    console.error("The API did not start.");
    shutdown(1);
  }
  await new Promise((r) => setTimeout(r, 250));
}
const api = `http://127.0.0.1:${apiPort}/api/v1`;
for (const portal of Object.keys(apps)) {
  start(`${portal} app`, process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "--bypass-lock"], { cwd: root, env: { ...process.env, PORTAL: portal, VITE_USE_MOCKS: "false", VITE_API_BASE_URL: api } });
}
console.log(`
Student portal   http://127.0.0.1:${apps.student}/login
Mentor portal    http://127.0.0.1:${apps.mentor}/login
Admin portal     http://127.0.0.1:${apps.admin}/login
Sample accounts use the password demo-password-123. Press Ctrl+C to stop everything.
`);
