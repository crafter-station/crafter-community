import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllMembers, getAllProjects, getMemberBySlug } from "@/lib/members";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllMembers().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) return { title: "member not found" };
  const name = member.name.replace(/^~\s*/, "");
  return {
    title: `${name} · crafter-community`,
    description: member.bio ?? `${name} — ${member.messageCount} mensajes en Crafter Station`,
  };
}

export default async function MemberPage({ params }: PageProps) {
  const { slug } = await params;
  const member = getMemberBySlug(slug);
  if (!member) notFound();

  const projects = getAllProjects().filter((p) => p.authorSlug === member.slug);
  const displayName = member.name.replace(/^~\s*/, "").trim();

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link
        href="/directory"
        className="text-xs text-muted-foreground hover:text-emerald-400 font-mono transition-interactive mb-8 inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
      >
        ← directorio
      </Link>

      <div className="bg-card border border-border rounded p-6 mb-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xs text-emerald-400 font-mono mb-1">
              {">"} members/{slug}
            </div>
            <h1 className="text-xl font-bold font-mono" style={{ textWrap: "balance" }}>
              {displayName}
            </h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            {member.badge === "top25" && (
              <span className="text-[10px] font-mono bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded px-2 py-0.5">
                TOP 25
              </span>
            )}
            {member.badge === "active" && (
              <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700 rounded px-2 py-0.5">
                ACTIVE
              </span>
            )}
            {member.claimedBy && (
              <span className="text-[10px] font-mono bg-blue-400/10 text-blue-400 border border-blue-400/20 rounded px-2 py-0.5">
                RECLAMADO
              </span>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4 py-3 border-t border-b border-border">
          <div>
            <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
              {member.messageCount}
            </div>
            <div className="text-xs text-muted-foreground font-mono">mensajes</div>
          </div>
          <div>
            <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
              {projects.length}
            </div>
            <div className="text-xs text-muted-foreground font-mono">proyectos</div>
          </div>
          <div>
            <div className="text-xs font-mono text-muted-foreground mt-1">
              {member.firstSeen && <span>desde {member.firstSeen}</span>}
            </div>
          </div>
        </div>

        {/* Bio */}
        {member.bio ? (
          <p className="text-sm text-muted-foreground font-mono leading-relaxed mb-4">
            {member.bio}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground/50 font-mono mb-4 italic">
            sin bio — perfil no reclamado
          </p>
        )}

        {/* Links */}
        {member.links && Object.keys(member.links).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {member.links.github && (
              <a
                href={member.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground border border-border rounded px-2 py-1 hover:border-emerald-400/30 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                github ↗
              </a>
            )}
            {member.links.web && (
              <a
                href={member.links.web}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground border border-border rounded px-2 py-1 hover:border-emerald-400/30 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                web ↗
              </a>
            )}
            {member.links.twitter && (
              <a
                href={member.links.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground border border-border rounded px-2 py-1 hover:border-emerald-400/30 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                twitter ↗
              </a>
            )}
            {member.links.linkedin && (
              <a
                href={member.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground border border-border rounded px-2 py-1 hover:border-emerald-400/30 hover:text-emerald-400 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                linkedin ↗
              </a>
            )}
          </div>
        )}

        {!member.claimedBy && (
          <Link
            href="/claim"
            className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 border border-emerald-400/20 rounded px-3 py-1.5 hover:bg-emerald-400/10 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            ¿eres tú? reclamar perfil →
          </Link>
        )}
      </div>

      {/* Projects */}
      {projects.length > 0 && (
        <div>
          <div className="text-xs text-emerald-400 font-mono mb-3">// proyectos</div>
          <div className="space-y-2">
            {projects.map((p) => (
              <a
                key={p.url}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-3 bg-card border border-border rounded p-3 hover:border-emerald-400/30 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98]"
              >
                <div className="min-w-0">
                  <div className="font-mono text-sm font-bold group-hover:text-emerald-400 transition-interactive mb-0.5">
                    {p.title}
                  </div>
                  <div className="text-xs text-muted-foreground font-mono truncate">{p.url}</div>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1.5 py-0.5 shrink-0">
                  {p.source}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
