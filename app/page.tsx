import Link from "next/link";
import { MemberCard } from "@/components/member-card";
import { getAllMembers, getAllProjects, getTopMembers } from "@/lib/members";

export const revalidate = 3600;

export default function HomePage() {
  const members = getAllMembers();
  const projects = getAllProjects();
  const top = getTopMembers(6);

  const top25Count = members.filter((m) => m.badge === "top25").length;

  const stats = [
    { label: "builders", value: members.length },
    { label: "proyectos", value: projects.length },
    { label: "top activos", value: top25Count },
    { label: "mensajes", value: "9.8k" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <section className="mb-16">
        <div className="mb-2 text-emerald-400 text-xs font-mono">$ ./crafter-community --start</div>
        <h1 className="text-3xl sm:text-4xl font-bold font-mono tracking-tight mb-4" style={{ textWrap: "balance" } as React.CSSProperties}>
          <span className="text-emerald-400">&gt;_</span> crafter-community
        </h1>
        <p className="text-muted-foreground font-mono text-sm max-w-lg mb-8 leading-relaxed">
          El hub donde la comunidad Crafter Station es visible. Sembrado con datos reales del grupo
          — quién escribe, qué construye, qué publica.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-border rounded overflow-hidden mb-8">
          {stats.map((s) => (
            <div key={s.label} className="bg-card px-4 py-3">
              <div className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">{s.value}</div>
              <div className="text-xs text-muted-foreground font-mono">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/directory"
            className="inline-flex items-center gap-2 bg-emerald-400 text-black font-mono text-sm font-bold px-4 py-2 rounded hover:bg-emerald-300 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            explorar directorio →
          </Link>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 border border-border font-mono text-sm px-4 py-2 rounded hover:border-emerald-400/50 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            ver proyectos →
          </Link>
          <Link
            href="/claim"
            className="inline-flex items-center gap-2 border border-border font-mono text-sm px-4 py-2 rounded hover:border-emerald-400/50 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            reclamar perfil
          </Link>
        </div>
      </section>

      {/* Top builders */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-mono text-sm font-bold">
            <span className="text-emerald-400">//</span> top builders
          </h2>
          <Link
            href="/directory"
            className="text-xs text-muted-foreground hover:text-emerald-400 transition-colors duration-150 font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
          >
            ver todos ({members.length}) →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {top.map((member) => (
            <MemberCard key={member.slug} member={member} />
          ))}
        </div>
      </section>

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-mono text-sm font-bold">
              <span className="text-emerald-400">//</span> proyectos reales
            </h2>
            <Link
              href="/projects"
              className="text-xs text-muted-foreground hover:text-emerald-400 transition-colors duration-150 font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
            >
              ver todos ({projects.length}) →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.slice(0, 6).map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-card border border-border rounded p-3 hover:border-emerald-400/30 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98]"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-mono text-sm font-bold group-hover:text-emerald-400 transition-colors truncate">
                    {p.title}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5 shrink-0">
                    {p.source}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground font-mono truncate">{p.url}</div>
                <div className="text-xs text-muted-foreground font-mono mt-1">
                  by {p.authorName.replace(/^~\s*/, "")}
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* CTA claim */}
      <section className="border border-border rounded p-6 bg-card">
        <div className="text-xs text-emerald-400 font-mono mb-2">// claim_your_profile</div>
        <h3 className="font-mono font-bold mb-2">¿Sos parte de la comunidad?</h3>
        <p className="text-sm text-muted-foreground font-mono mb-4">
          Si escribiste en el grupo, tu perfil ya existe. Hacé login y reclamalo para agregar tu
          bio, links, foto y proyectos.
        </p>
        <Link
          href="/claim"
          className="inline-flex items-center gap-2 border border-emerald-400/30 text-emerald-400 font-mono text-sm px-4 py-2 rounded hover:bg-emerald-400/10 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
        >
          reclamar perfil →
        </Link>
      </section>
    </div>
  );
}
