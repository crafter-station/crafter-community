import Link from "next/link";
import type { MemberData } from "@/lib/members";
import { cn } from "@/lib/utils";

interface MemberCardProps {
  member: MemberData;
  className?: string;
}

export function MemberCard({ member, className }: MemberCardProps) {
  const displayName = member.name.replace(/^~\s*/, "").trim();
  const isTop25 = member.badge === "top25";
  const isActive = member.badge === "active";

  return (
    <div
      className={cn(
        "group relative bg-card border border-border rounded p-3 hover:border-emerald-400/30 transition-interactive active:scale-[0.97]",
        className
      )}
    >
      {/* Stretched link covers the whole card — keyboard/AT users navigate here */}
      <Link
        href={`/members/${member.slug}`}
        className="absolute inset-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label={`Ver perfil de ${displayName}`}
      />

      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <span className="text-emerald-400 text-xs">{">"} </span>
          <span className="font-mono text-sm font-bold group-hover:text-emerald-400 transition-colors truncate">
            {displayName}
          </span>
        </div>
        {isTop25 && (
          <span className="text-[10px] font-mono bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded px-1.5 py-0.5 shrink-0">
            TOP
          </span>
        )}
        {isActive && !isTop25 && (
          <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700 rounded px-1.5 py-0.5 shrink-0">
            ACTIVE
          </span>
        )}
      </div>

      <div className="text-xs text-muted-foreground font-mono">
        <span className="tabular-nums">{member.messageCount}</span> mensajes
        {member.claimedBy && <span className="ml-2 text-emerald-400/70">• reclamado</span>}
      </div>

      {member.bio && (
        <p className="text-xs text-muted-foreground font-mono mt-2 line-clamp-2 leading-relaxed">
          {member.bio}
        </p>
      )}

      {member.links && Object.keys(member.links).length > 0 && (
        <div className="relative z-10 flex gap-2 mt-2">
          {member.links.github && (
            <a
              href={member.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub de ${displayName}`}
              className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5 hover:border-emerald-400/40 hover:text-emerald-400/80 transition-colors"
            >
              gh
            </a>
          )}
          {member.links.web && (
            <a
              href={member.links.web}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Web de ${displayName}`}
              className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5 hover:border-emerald-400/40 hover:text-emerald-400/80 transition-colors"
            >
              web
            </a>
          )}
          {member.links.twitter && (
            <a
              href={member.links.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Twitter/X de ${displayName}`}
              className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5 hover:border-emerald-400/40 hover:text-emerald-400/80 transition-colors"
            >
              tw
            </a>
          )}
          {member.links.linkedin && (
            <a
              href={member.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn de ${displayName}`}
              className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5 hover:border-emerald-400/40 hover:text-emerald-400/80 transition-colors"
            >
              li
            </a>
          )}
        </div>
      )}
    </div>
  );
}
