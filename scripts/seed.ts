#!/usr/bin/env tsx
/**
 * seed.ts
 * Siembra la DB Neon con los datos de members.json y projects.json
 * Si existe data/phones.json (generado por scrape-phones.ts), los phones
 * se cargan en la columna phone con phoneVisible: false por defecto.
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

// Load phones.json if it exists (output of scrape-phones.ts — gitignored)
const phonesPath = path.join(process.cwd(), "data", "phones.json");
let phonesData: Array<{ name: string; phone: string }> = [];
try {
	const raw = readFileSync(phonesPath, "utf-8");
	phonesData = JSON.parse(raw) as typeof phonesData;
	console.log(`Loaded ${phonesData.length} phones from data/phones.json`);
} catch {
	console.log(
		"data/phones.json not found — seeding without phones (phoneVisible: false)",
	);
}

// Build lookup: member name (lowercased) -> phone number
const phoneByName = new Map<string, string>(
	phonesData.map(({ name, phone }) => [
		name.trim().toLowerCase(),
		phone.trim(),
	]),
);

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error("DATABASE_URL not set");
const db = drizzle(neon(dbUrl), { schema });

async function main() {
	console.log("Seeding members...");

	let membersSeeded = 0;
	let phonesMatched = 0;
	for (const m of membersData as schema.NewMember[]) {
		const phone = phoneByName.get(m.name.trim().toLowerCase()) ?? null;
		if (phone) phonesMatched++;
		await db
			.insert(schema.members)
			.values({
				name: m.name,
				slug: m.slug,
				messageCount: m.messageCount,
				badge: m.badge as "top25" | "active" | null | undefined,
				firstSeen: m.firstSeen,
				lastSeen: m.lastSeen,
				phone: phone ?? undefined,
				phoneVisible: false, // always hidden until member claims and opts in
			})
			.onConflictDoUpdate({
				target: schema.members.slug,
				set: {
					messageCount: m.messageCount,
					badge: m.badge as "top25" | "active" | null | undefined,
					lastSeen: m.lastSeen,
					// Only overwrite phone from scrape if we have one; never overwrite a claimed phone
					...(phone ? { phone } : {}),
					updatedAt: new Date(),
				},
			});
		membersSeeded++;
	}
	console.log(
		`Seeded ${membersSeeded} members (${phonesMatched} with scraped phone)`,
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
				authorSlug: p.authorSlug,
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
