import { getAllMembers, getAllProjects } from "@/lib/members";
import { DirectoryClient } from "./directory-client";

export const metadata = {
  title: "directorio · crafter-community",
  description: "Todos los builders de Crafter Station, rankeados por actividad.",
};

export default function DirectoryPage() {
  const members = getAllMembers();
  const projects = getAllProjects();
  const projectSlugs = new Set(projects.map((p) => p.authorSlug));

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

      <DirectoryClient members={members} projectSlugs={[...projectSlugs]} />
    </div>
  );
}
