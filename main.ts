// Boost-X daily carrier, 19 Dec 2026 edition.
// The entry is the quote posts named in POSTS.json; this program only
// validates their addresses and prints a deterministic summary.
// Scoring rule from the brief: 2 points per repost/quote, 1 per like,
// read by the house from X at the deadline.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

type PostsFile = { posts: string[] };

const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function loadPosts(): string[] {
  try {
    const raw = readFileSync(new URL("./POSTS.json", import.meta.url), "utf8");
    const parsed = JSON.parse(raw) as PostsFile;
    return Array.isArray(parsed.posts) ? parsed.posts : [];
  } catch {
    return [];
  }
}

const posts = loadPosts();
const valid = posts.filter((url) => POST_URL.test(url));
const lines = [
  `Boost-X 20261219 entry: ${valid.length} valid post address(es) of ${posts.length} listed`,
  ...valid.map((url) => `- ${url}`),
  "Live repost/quote/like counts are read by the house from X.",
];
const summary = lines.join("\n") + "\n";
process.stdout.write(summary);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/summary.txt`, summary);
  writeFileSync(
    `${outDir}/POSTS.json`,
    JSON.stringify({ posts: valid }, null, 2) + "\n",
  );
}
