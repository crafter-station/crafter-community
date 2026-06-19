import { NextResponse } from "next/server";
import { getAllMembers, getAllProjects, searchMembers } from "@/lib/members";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const badge = searchParams.get("badge") as "top25" | "active" | null;
  const hasProject = searchParams.get("hasProject") === "true";

  const results = searchMembers(q, {
    badge: badge ?? undefined,
    hasProject: hasProject || undefined,
  });

  const all = getAllMembers();
  const projects = getAllProjects();

  return NextResponse.json({
    members: results,
    total: all.length,
    filtered: results.length,
    projects: projects.length,
  });
}
