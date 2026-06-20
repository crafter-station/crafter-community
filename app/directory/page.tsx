import { getAllMembers, getAllProjects, getTopMembers } from "@/lib/members";
import { DirectoryClient } from "./directory-client";
import { CommunityStatsBanner } from "@/components/community-stats-banner";

export const metadata = {
  title: "directorio · crafter-community",
  description: "Todos los builders de Crafter Station, rankeados por actividad.",
};

export default function DirectoryPage() {
  const members = getAllMembers();
  const projects = getAllProjects();
  const projectSlugs = new Set(projects.map((p) => p.authorSlug));
  const top5 = getTopMembers(5).map((m) => ({
    name: m.name.replace(/^~\s*/, "").trim(),
    messageCount: m.messageCount,
    badge: m.badge,
  }));
  const activeCount = members.filter((m) => m.badge === "active").length;
  const top25Count = members.filter((m) => m.badge === "top25").length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="text-xs text-emerald-400 font-mono mb-1">// directory</div>
        <h1 className="text-2xl font-bold font-mono tracking-tight mb-2" style={{ textWrap: "balance" } as React.CSSProperties}>
          <span className="text-emerald-400">&gt;_</span> builders
        </h1>
        <p className="text-sm text-muted-foreground font-mono">
          {members.length} miembros rankeados por actividad · datos reales del chat
        </p>
      </div>

      <div className="mb-6">
        <CommunityStatsBanner
          totalMembers={members.length}
          top5={top5}
          activeCount={activeCount}
          top25Count={top25Count}
        />
      </div>

      <DirectoryClient members={members} projectSlugs={[...projectSlugs]} />
    </div>
  );
}
