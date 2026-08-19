import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

function loadEnv(path) {
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index < 0) continue;
    let key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function redact(text) {
  return text
    .replace(/[A-Za-z0-9+/=_-]{24,}/g, "[redacted]")
    .replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "postgres://[redacted]");
}

const root = resolve(import.meta.dirname, "..");
const env = loadEnv(resolve(root, ".env"));
env.ENVIRONMENT = "production";
env.CORS_ORIGINS = [
  "https://frontend-lovat-zeta-44.vercel.app",
  "https://frontend-be9orjpxd-shreevatsakanala-7501s-projects.vercel.app",
].join(",");

if (env.DATABASE_URL && !/sslmode=/i.test(env.DATABASE_URL)) {
  env.DATABASE_URL += (env.DATABASE_URL.includes("?") ? "&" : "?") + "sslmode=require";
}

const args = [
  "--yes",
  "vercel@latest",
  "deploy",
  "--prod",
  "--yes",
  "--project",
  "prakruti-api",
  "--scope",
  "shreevatsakanala-7501s-projects",
];
for (const [key, value] of Object.entries(env)) {
  args.push("-e", `${key}=${value}`);
}

const result = spawnSync("npx", args, {
  cwd: root,
  encoding: "utf8",
  env: { ...process.env, NODE_OPTIONS: "--use-system-ca" },
  shell: true,
  windowsHide: true,
  maxBuffer: 10 * 1024 * 1024,
});

const combined = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
const urls = [...combined.matchAll(/https:\/\/[a-z0-9.-]+\.vercel\.app[^\s]*/gi)].map(
  (match) => match[0],
);
console.log(Array.from(new Set(urls)).join("\n") || "(no vercel url parsed)");
console.log(`exit ${result.status}`);
if (result.status !== 0) {
  console.error(redact(combined).slice(-5000));
  process.exit(result.status ?? 1);
}
