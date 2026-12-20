// Boost-X daily entry: publish the four quote-post links for scoring.
// The harness reads POSTS.json from the output directory, so this
// program copies the checked-in file there byte for byte.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "POSTS.json");

function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return resolve(fromEnv);
  }
  return join(here, "out");
}

function checkPayload(payload: Buffer): void {
  const parsed: unknown = JSON.parse(payload.toString("utf8"));
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("POSTS.json must contain a JSON object");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0) {
    throw new Error("POSTS.json must list at least one post URL");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
      throw new Error(`unexpected post entry: ${String(post)}`);
    }
  }
}

function main(): void {
  const payload = readFileSync(sourcePath);
  checkPayload(payload);
  const outputDir = pickOutputDir();
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), payload);
}

main();
