#!/usr/bin/env tsx
/**
 * seed.ts
 * Siembra la DB Neon con los datos de members.json y projects.json
 * Run: pnpm seed
 *
 * Requiere DATABASE_URL en .env.local
 */

import { readFileSync } from "node:fs";
import path from "node:path";

// Load .env.local before importing db (tsx doesn't auto-load env files)
const envPath = path.join(process.cwd(), ".env.local");
try {
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key && !process.env[key]) process.env[key] = value;
  }
} catch {
  // .env.local not found, rely on process.env
}

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import membersData from "../data/members.json";
import projectsData from "../data/projects.json";
import * as schema from "../db/schema";

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error("DATABASE_URL not set");
const db = drizzle(neon(dbUrl), { schema });

async function main() {
  console.log("Seeding members...");

  let membersSeeded = 0;
  for (const m of membersData as schema.NewMember[]) {
    await db
      .insert(schema.members)
      .values({
        name: m.name,
        slug: m.slug,
        messageCount: m.messageCount,
        badge: m.badge as "top25" | "active" | null | undefined,
        firstSeen: m.firstSeen,
        lastSeen: m.lastSeen,
        phoneVisible: false,
      })
      .onConflictDoUpdate({
        target: schema.members.slug,
        set: {
          messageCount: m.messageCount,
          badge: m.badge as "top25" | "active" | null | undefined,
          lastSeen: m.lastSeen,
          updatedAt: new Date(),
        },
      });
    membersSeeded++;
  }
  console.log(`Seeded ${membersSeeded} members`);

  // authorSlug es FK a members.slug; si el autor no es un miembro conocido,
  // dejamos el slug en null (preservamos authorName) para no violar la FK.
  const memberSlugs = new Set(
    (membersData as schema.NewMember[]).map((m) => m.slug),
  );

  console.log("Seeding projects...");
  let projectsSeeded = 0;
  for (const p of projectsData as Array<{
    url: string;
    title: string;
    source: string;
    authorName: string;
    authorSlug: string;
    context: string;
  }>) {
    await db
      .insert(schema.projects)
      .values({
        url: p.url,
        title: p.title,
        source: p.source as schema.Project["source"],
        authorName: p.authorName,
        authorSlug: memberSlugs.has(p.authorSlug) ? p.authorSlug : null,
        context: p.context,
      })
      .onConflictDoNothing();
    projectsSeeded++;
  }
  console.log(`Seeded ${projectsSeeded} projects`);

  console.log("Done!");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
