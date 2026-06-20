// generated via v0 Platform API · crafter-community stats banner
// v0 chat: https://v0.app/chat/eAY07chuKg6

interface CommunityStatsBannerProps {
  totalMembers: number
  top5: Array<{ name: string; messageCount: number; badge: string | null }>
  activeCount: number
  top25Count: number
}

export function CommunityStatsBanner({
  totalMembers,
  top5,
  activeCount,
  top25Count,
}: CommunityStatsBannerProps) {
  const ranks = ["01", "02", "03", "04", "05"]

  return (
    <div className="border border-border rounded-sm bg-[#09090b] px-6 py-4 flex gap-0 w-full">
      {/* LEFT ZONE */}
      <div className="flex flex-col justify-center w-[40%] border-r border-border pr-6">
        <span className="text-emerald-400 font-mono text-xs mb-1">
          {"// community"}
        </span>

        <span
          className="text-4xl font-bold tabular-nums font-mono leading-none"
          style={{ color: "#34d399" }}
        >
          {totalMembers.toLocaleString()}
        </span>

        <span className="text-xs text-muted-foreground font-mono mt-1 mb-3">
          builders
        </span>

        <div className="flex flex-wrap gap-2">
          <span className="text-[10px] font-mono bg-zinc-800 border border-zinc-700 rounded-sm px-2 py-0.5 text-zinc-400">
            {top25Count} top contributors
          </span>
          <span className="text-[10px] font-mono bg-zinc-800 border border-zinc-700 rounded-sm px-2 py-0.5 text-zinc-400">
            {activeCount} active
          </span>
        </div>
      </div>

      {/* RIGHT ZONE */}
      <div className="flex flex-col justify-center w-[60%] pl-6">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-3">
          top contributors
        </p>

        <ul className="flex flex-col gap-2">
          {top5.map((member, index) => (
            <li key={member.name} className="flex items-center gap-2 min-w-0">
              {/* Rank */}
              <span
                className="font-mono text-xs w-6 shrink-0 tabular-nums"
                style={{ color: "#34d399" }}
              >
                {ranks[index]}
              </span>

              {/* Name */}
              <span className="font-mono text-sm text-zinc-100 truncate flex-1 min-w-0">
                {member.name}
              </span>

              {/* Message count */}
              <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0 ml-2">
                {member.messageCount.toLocaleString()}
                <span className="ml-1 text-zinc-600">msgs</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
