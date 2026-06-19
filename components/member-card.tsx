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
    <Link
      href={`/members/${member.slug}`}
      className={cn(
        "group block bg-card border border-border rounded p-3 hover:border-emerald-400/30 transition-[colors,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <span className="text-emerald-400 text-xs">{">"} </span>
          <span className="font-mono text-sm font-bold group-hover:text-emerald-400 transition-colors" style={{ textWrap: "balance" } as React.CSSProperties}>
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
        <div className="flex gap-2 mt-2">
          {member.links.github && (
            <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5">
              gh
            </span>
          )}
          {member.links.web && (
            <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5">
              web
            </span>
          )}
          {member.links.twitter && (
            <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5">
              tw
            </span>
          )}
          {member.links.linkedin && (
            <span className="text-[10px] font-mono text-muted-foreground border border-border rounded px-1 py-0.5">
              li
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
