/**
 * Data access layer for members.
 * Uses static JSON when DB is not configured, real DB otherwise.
 */

import membersJson from "@/data/members.json";
import projectsJson from "@/data/projects.json";

export type MemberData = {
  name: string;
  slug: string;
  messageCount: number;
  badge: "top25" | "active" | null;
  firstSeen: string;
  lastSeen: string;
  // Profile fields (only available after claim)
  bio?: string;
  photoUrl?: string;
  links?: {
    github?: string;
    twitter?: string;
    web?: string;
    linkedin?: string;
  };
  phone?: string | null;
  phoneVisible?: boolean;
  claimedBy?: string | null;
};

export type ProjectData = {
  url: string;
  title: string;
  source: string;
  authorName: string;
  authorSlug: string;
  context: string;
};

export function getAllMembers(): MemberData[] {
  return membersJson as MemberData[];
}

export function getMemberBySlug(slug: string): MemberData | undefined {
  return (membersJson as MemberData[]).find((m) => m.slug === slug);
}

export function getTopMembers(n = 25): MemberData[] {
  return (membersJson as MemberData[]).slice(0, n);
}

export function getAllProjects(): ProjectData[] {
  return projectsJson as ProjectData[];
}

export function searchMembers(
  query: string,
  filter?: {
    hasProject?: boolean;
    badge?: "top25" | "active" | null;
  }
): MemberData[] {
  let results = membersJson as MemberData[];

  if (query) {
    const q = query.toLowerCase().replace(/^~\s*/, "");
    results = results.filter((m) => m.name.toLowerCase().replace(/^~\s*/, "").includes(q));
  }

  if (filter?.badge) {
    results = results.filter((m) => m.badge === filter.badge);
  }

  if (filter?.hasProject) {
    const projectSlugs = new Set((projectsJson as ProjectData[]).map((p) => p.authorSlug));
    results = results.filter((m) => projectSlugs.has(m.slug));
  }

  return results;
}

export function formatName(name: string): string {
  // Remove WhatsApp ~ prefix and trim
  return name.replace(/^~\s*/, "").trim();
}
