#!/usr/bin/env tsx
/**
 * parse-chat.ts
 * Parsea /Users/shiara/Downloads/_chat.txt y genera:
 *   data/members.json  — 440 miembros (incluye contactos con número como nombre)
 *   data/projects.json — proyectos reales extraídos del chat
 *
 * Run: pnpm parse-chat
 */

import fs from "node:fs";
import path from "node:path";

const CHAT_PATH = "/Users/shiara/Downloads/_chat.txt";
const OUT_DIR = path.join(process.cwd(), "data");

// WhatsApp export line format:
// [DD/MM/YY, HH:MM:SS AM/PM] Name: message
// or (iOS): [DD/MM/YY, HH:MM:SS] Name: message
// Lines may start with U+200E (LTR mark). Time separator uses U+202F (narrow no-break space).
// We strip all Unicode directional/invisible markers before matching.
const MSG_REGEX =
  /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),[\s  ]+(\d{1,2}:\d{2}:\d{2}[\s  ]*(?:AM|PM)?)\][\s  ]+([^:]+):\s*([\s\S]*)$/;

// URLs we care about for projects
const PROJECT_URL_PATTERNS = [
  /https?:\/\/[\w-]+\.crafter\.run\/?[\S]*/gi,
  /https?:\/\/github\.com\/crafter-station\/[\w-]+/gi,
  // Personal GitHub repos shared by members (2 path segments = user/repo)
  /https?:\/\/github\.com\/[\w-]+\/[\w.-]+/gi,
  /https?:\/\/[\w-]+\.vercel\.app\/?[\S]*/gi,
  /https?:\/\/[\w-]+\.pages\.dev\/?[\S]*/gi,
];

// Noise URLs to exclude (not community-built projects)
const NOISE_URL_PREFIXES = [
  "https://youtu.be",
  "https://www.youtube.com",
  "https://twitter.com",
  "https://x.com",
  "https://t.co",
  "https://linkedin.com",
  "https://www.linkedin.com",
  "https://pll.harvard.edu",
  "https://console.apify.com",
  "https://developers.meta.com",
  "https://github.com/crafter-station/petdex/pull",
  "https://github.com/cursor",
  "https://github.com/vercel-labs",
  "https://github.com/microsoft",
  "https://copilot-billing-preview.github.com",
  // Third-party orgs/tools (not community member projects)
  "https://github.com/anthropic",
  "https://github.com/openai",
  "https://github.com/google",
  "https://github.com/vercel",
  "https://github.com/supabase",
  "https://github.com/shadcn",
  "https://github.com/shadcn-ui",
  "https://github.com/tailwindlabs",
  "https://github.com/facebook",
  "https://github.com/github",
  "https://github.com/whiskeysockets",
  "https://github.com/wwebjs",
  "https://github.com/awesome-",
  "https://github.com/kbtale/awesome",
  "https://github.com/evolution-foundation",
  "https://github.com/Fraunhofer",
  "https://github.com/obra",
  "https://github.com/steipete",
  "https://github.com/ruvnet",
  "https://github.com/tinyhumansai",
  "https://github.com/pbakaus",
  "https://github.com/XiaomiMiMo",
  "https://github.com/Gentleman-Programming",
  "https://github.com/code-yeongyu",
  "https://github.com/dmmulroy",
  "https://github.com/lout33",
  "https://github.com/openclaw",
  "https://github.com/Bravine-Kulei",
  "https://github.com/advaypakhale",
  "https://github.com/affaan-m",
  "https://github.com/EliseWindbloom",
];

function isNoise(url: string): boolean {
  return NOISE_URL_PREFIXES.some((prefix) => url.toLowerCase().startsWith(prefix.toLowerCase()));
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function isPhoneNumber(name: string): boolean {
  // Names that are just phone numbers
  return /^[+\d\s‪‬﻿()-]+$/.test(name.trim());
}

// System/join-leave events that don't count as real messages
function isJoinLeaveEvent(message: string): boolean {
  const joinLeavePhrases = [
    "joined using a group link",
    "was added",
    " left",
    "changed their phone number",
    "Messages and calls are end-to-end encrypted",
    "created group",
    "added you",
    "removed you",
    "changed the group",
    "changed the subject",
    "changed this group",
    "Security code changed",
    "You were added",
    "Multiple people have joined",
    "multiple people have joined",
  ];
  return joinLeavePhrases.some((p) => message.toLowerCase().includes(p.toLowerCase()));
}

// Media-only messages (images, stickers) — member appeared but we don't count this as a text message
function isMediaOnly(message: string): boolean {
  const msg = message.trim().toLowerCase();
  return (
    msg === "image omitted" ||
    msg === "sticker omitted" ||
    msg === "video omitted" ||
    msg === "audio omitted" ||
    msg === "gif omitted" ||
    msg === "document omitted" ||
    msg === "contact card omitted" ||
    // image+caption or just ends with "omitted"
    (msg.endsWith("omitted") && msg.split(" ").length <= 3)
  );
}

function extractProjectUrls(text: string): Array<{ url: string; source: string }> {
  const found: Array<{ url: string; source: string }> = [];
  for (const pattern of PROJECT_URL_PATTERNS) {
    pattern.lastIndex = 0;
    const matches = text.match(pattern) ?? [];
    for (const url of matches) {
      const cleanUrl = url.replace(/[.,;)]+$/, "");
      if (isNoise(cleanUrl)) continue;
      let source = "other";
      if (cleanUrl.includes(".crafter.run")) source = "crafter.run";
      else if (cleanUrl.includes("github.com/crafter-station")) source = "github-crafter";
      else if (cleanUrl.includes(".vercel.app")) source = "vercel";
      else if (cleanUrl.includes(".pages.dev")) source = "pages.dev";
      found.push({ url: cleanUrl, source });
    }
  }
  return found;
}

function inferTitle(url: string): string {
  try {
    const u = new URL(url);
    // github.com/crafter-station/REPO
    if (u.hostname === "github.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length >= 2) return parts[1];
    }
    // subdomain.crafter.run -> subdomain
    if (u.hostname.endsWith(".crafter.run")) {
      return u.hostname.replace(".crafter.run", "");
    }
    // vercel/pages.dev
    return u.hostname.split(".")[0];
  } catch {
    return url;
  }
}

interface MemberEntry {
  name: string;
  slug: string;
  messageCount: number;
  badge: "top25" | "active" | null;
  firstSeen: string;
  lastSeen: string;
}

interface ProjectEntry {
  url: string;
  title: string;
  source: string;
  authorName: string;
  authorSlug: string;
  context: string;
}

// --- MAIN ---
const chatText = fs.readFileSync(CHAT_PATH, "utf-8");
const lines = chatText.split("\n");

// messageCount: only text/URL messages (not join/leave or pure media)
const memberCounts = new Map<string, number>();
// allAppearances: all named members who appeared at all (including join-only)
const memberAppearances = new Set<string>();
const memberFirst = new Map<string, string>();
const memberLast = new Map<string, string>();
const projectMap = new Map<string, ProjectEntry>();

let currentAuthor = "";
let currentDate = "";
let currentMessage = "";

function processMessage() {
  if (!currentAuthor || !currentMessage) return;

  const name = currentAuthor.trim();
  // Phone-number contacts (unsaved members) are real group participants — include them.
  // Their names are just phone numbers, but they wrote in the chat.

  // Track all appearances (join, leave, media, text — everything), including phone numbers
  memberAppearances.add(name);
  if (!memberFirst.has(name)) memberFirst.set(name, currentDate);
  memberLast.set(name, currentDate);

  // Skip join/leave system events for message count
  if (isJoinLeaveEvent(currentMessage)) return;

  // Count real messages (text, URLs, media with captions)
  // Skip pure media-only (no text content to analyze)
  if (!isMediaOnly(currentMessage)) {
    const prevCount = memberCounts.get(name) ?? 0;
    memberCounts.set(name, prevCount + 1);
  }

  // Extract project URLs from this message (even if media-only, might have URL in caption)
  const projectUrls = extractProjectUrls(currentMessage);
  for (const { url, source } of projectUrls) {
    if (!projectMap.has(url)) {
      projectMap.set(url, {
        url,
        title: inferTitle(url),
        source,
        authorName: name,
        authorSlug: slugify(name),
        context: currentMessage.slice(0, 200).replace(/\n/g, " "),
      });
    }
  }
}

for (const line of lines) {
  // Remove ZWSP and directional marks that WhatsApp adds
  const cleanLine = line.replace(/[‎‪‬﻿‏]/g, "");

  const match = cleanLine.match(MSG_REGEX);
  if (match) {
    // Save previous message
    processMessage();

    const [, date, _time, author, message] = match;
    currentAuthor = author;
    currentDate = date;
    currentMessage = message;
  } else if (currentAuthor && cleanLine.trim()) {
    // Continuation of multi-line message
    currentMessage += `\n${cleanLine}`;
  }
}
// Process last message
processMessage();

// Build members array: include ALL named members who appeared in the chat
// Members with real messages first (sorted by count), then join-only members at the end
const membersWithMessages = [...memberCounts.entries()].sort((a, b) => b[1] - a[1]);
const membersWithMessagesNames = new Set(membersWithMessages.map(([name]) => name));
// Join-only members (appeared in the chat but only sent join/leave/media with 0 text msgs)
const joinOnlyMembers = [...memberAppearances]
  .filter((name) => !membersWithMessagesNames.has(name))
  .sort(); // alphabetical

const allSortedMembers: Array<[string, number]> = [
  ...membersWithMessages,
  ...joinOnlyMembers.map((name): [string, number] => [name, 0]),
];

// Assign slugs, handle duplicates
const slugCounts = new Map<string, number>();

const members: MemberEntry[] = allSortedMembers.map(([name, count], index) => {
  let baseSlug = slugify(name);
  if (!baseSlug) baseSlug = `member-${index}`;

  const existing = slugCounts.get(baseSlug) ?? 0;
  slugCounts.set(baseSlug, existing + 1);
  const slug = existing === 0 ? baseSlug : `${baseSlug}-${existing}`;

  // Badge based on message count rank among those with messages
  const rankIndex = membersWithMessages.findIndex(([n]) => n === name);
  let badge: MemberEntry["badge"] = null;
  if (rankIndex >= 0 && rankIndex < 25) badge = "top25";
  else if (count >= 10) badge = "active";

  return {
    name,
    slug,
    messageCount: count,
    badge,
    firstSeen: memberFirst.get(name) ?? "",
    lastSeen: memberLast.get(name) ?? "",
  };
});

// Build projects array - deduplicated, real projects only
const projects: ProjectEntry[] = [...projectMap.values()]
  .map((p) => ({
    ...p,
    // Normalize .git suffix in URLs and titles
    url: p.url.replace(/\.git$/, ""),
    title: p.title.replace(/\.git$/, ""),
  }))
  .filter(
    (p) =>
      // Filter out sub-paths of repos (pull requests, specific pet pages, etc.)
      !p.url.includes("/pull/") &&
      !p.url.includes("/pets/") &&
      !p.url.includes("/join/") &&
      !p.url.includes("/blob/") &&
      !p.url.includes("/commit/") &&
      !p.url.includes("/issues/") &&
      !p.url.includes("/actions") &&
      !p.url.includes("/releases") &&
      // Remove profile-only GitHub URLs (no repo name = just user profile)
      !(p.url.match(/^https:\/\/github\.com\/[\w-]+\/?$/) !== null) &&
      // Remove GitHub org pages (e.g. github.com/orgs/crafter-station — not a project repo)
      !p.url.includes("github.com/orgs/") &&
      // Remove entries with empty authorSlug (author name not identifiable, e.g. "~ .")
      p.authorSlug.trim() !== ""
  );

// Write output
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "members.json"), JSON.stringify(members, null, 2));
fs.writeFileSync(path.join(OUT_DIR, "projects.json"), JSON.stringify(projects, null, 2));

console.log(`Parsed ${members.length} members`);
console.log(`Top 5 by messages:`);
members.slice(0, 5).forEach((m, i) => {
  console.log(`  ${i + 1}. ${m.name} — ${m.messageCount} msgs`);
});
console.log(`\nExtracted ${projects.length} projects`);
projects.slice(0, 10).forEach((p) => {
  console.log(`  ${p.source}: ${p.url} (by ${p.authorName})`);
});
