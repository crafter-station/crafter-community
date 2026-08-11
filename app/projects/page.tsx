import { getAllProjects } from "@/lib/members";

export const metadata = {
  title: "proyectos · crafter-community",
  description: "Proyectos reales construidos por la comunidad Crafter Station.",
};

const SOURCE_LABELS: Record<string, string> = {
  "crafter.run": "crafter.run",
  "github-crafter": "github/crafter-station",
  vercel: "vercel",
  "pages.dev": "pages.dev",
  other: "other",
};

const SOURCE_COLORS: Record<string, string> = {
  "crafter.run": "text-emerald-400 border-emerald-400/20 bg-emerald-400/5",
  "github-crafter": "text-blue-400 border-blue-400/20 bg-blue-400/5",
  vercel: "text-zinc-300 border-zinc-600 bg-zinc-800",
  "pages.dev": "text-orange-400 border-orange-400/20 bg-orange-400/5",
  other: "text-zinc-400 border-zinc-700 bg-zinc-900",
};

export default function ProjectsPage() {
  const projects = getAllProjects();

  const bySource = projects.reduce(
    (acc, p) => {
      acc[p.source] = (acc[p.source] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="text-xs text-emerald-400 font-mono mb-1">// projects</div>
        <h1 className="text-2xl font-bold font-mono tracking-tight mb-2" style={{ textWrap: "balance" } as React.CSSProperties}>
          <span className="text-emerald-400">&gt;_</span> proyectos
        </h1>
        <p className="text-sm text-muted-foreground font-mono mb-4">
          {projects.length} proyectos reales · extraídos de{" "}
          <span className="text-emerald-400">_chat.txt</span>
        </p>

        {/* Source breakdown */}
        <div className="flex flex-wrap gap-2 mb-6">
          {Object.entries(bySource).map(([source, count]) => (
            <span
              key={source}
              className={`text-xs font-mono border rounded px-2 py-0.5 ${SOURCE_COLORS[source] ?? SOURCE_COLORS.other}`}
            >
              {SOURCE_LABELS[source] ?? source}: {count}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {projects.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block bg-card border border-border rounded p-4 hover:border-emerald-400/30 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98]"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="font-mono text-sm font-bold group-hover:text-emerald-400 transition-interactive">
                {p.title}
              </span>
              <span
                className={`text-[10px] font-mono border rounded px-1.5 py-0.5 shrink-0 ${SOURCE_COLORS[p.source] ?? SOURCE_COLORS.other}`}
              >
                {SOURCE_LABELS[p.source] ?? p.source}
              </span>
            </div>

            <div className="text-xs text-muted-foreground font-mono truncate mb-2">{p.url}</div>

            {p.context && (
              <div className="text-xs text-muted-foreground font-mono line-clamp-2 leading-relaxed mb-2 italic">
                &ldquo;{p.context.slice(0, 100).replace(p.url, "").trim()}&rdquo;
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-muted-foreground">
                by {p.authorName.replace(/^~\s*/, "")}
              </span>
            </div>
          </a>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-20 text-muted-foreground font-mono text-sm">
          <div className="text-emerald-400 mb-2">[]</div>
          <div>sin proyectos todavía</div>
        </div>
      )}
    </div>
  );
}
