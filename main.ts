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
// Revision after the first kit check: a repeated address would double-count
// one quote, and two quotes from different accounts would break the brief's
// one-public-account rule, so both are flagged instead of silently summed.
const seen = new Set<string>();
const valid: string[] = [];
const duplicates: string[] = [];
for (const url of posts) {
  if (!POST_URL.test(url)) continue;
  if (seen.has(url)) duplicates.push(url);
  else {
    seen.add(url);
    valid.push(url);
  }
}
const accounts = new Set(
  valid.map((url) => url.split("/")[3].toLowerCase()),
);
const lines = [
  `Boost-X 20261219 entry: ${valid.length} valid post address(es) of ${posts.length} listed`,
  ...valid.map((url) => `- ${url}`),
  ...(duplicates.length
    ? [`Duplicate address(es) ignored: ${duplicates.join(", ")}`]
    : []),
  accounts.size === 1
    ? `All posts come from one account: @${[...accounts][0]}`
    : `Warning: posts span ${accounts.size} accounts, the brief allows one`,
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
