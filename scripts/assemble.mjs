#!/usr/bin/env node
// Assembles per-app Vite builds into a single SWA-shaped dist/ folder.
//
// Output:
//   dist/                  ← portal (root)
//   dist/app-one/          ← child app
//   dist/app-two/          ← child app
//   dist/staticwebapp.config.json

import { cp, mkdir, rm, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const portal = "portal";
const children = ["app-one", "app-two"];

async function main() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const portalDist = join(root, "apps", portal, "dist");
  if (!existsSync(portalDist)) {
    throw new Error(`Missing build output: ${portalDist}. Run \`npm run build:portal\` first.`);
  }
  await cp(portalDist, dist, { recursive: true });

  for (const name of children) {
    const src = join(root, "apps", name, "dist");
    if (!existsSync(src)) {
      throw new Error(`Missing build output: ${src}. Run \`npm run build:${name}\` first.`);
    }
    await cp(src, join(dist, name), { recursive: true });
  }

  await copyFile(
    join(root, "swa", "staticwebapp.config.json"),
    join(dist, "staticwebapp.config.json"),
  );

  console.log(`Assembled dist/ with: ${[portal, ...children].join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
