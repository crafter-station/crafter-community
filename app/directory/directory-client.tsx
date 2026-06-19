"use client";

import { useMemo, useState } from "react";
import { MemberCard } from "@/components/member-card";
import { Input } from "@/components/ui/input";
import type { MemberData } from "@/lib/members";
import { cn } from "@/lib/utils";

type Filter = "all" | "top25" | "active" | "claimed" | "withProject";

interface DirectoryClientProps {
  members: MemberData[];
  projectSlugs: string[];
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "todos" },
  { value: "top25", label: "top 25" },
  { value: "active", label: "activos" },
  { value: "claimed", label: "reclamados" },
  { value: "withProject", label: "con proyecto" },
];

const PAGE_SIZE = 48;

export function DirectoryClient({ members, projectSlugs }: DirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);

  const projectSlugSet = useMemo(() => new Set(projectSlugs), [projectSlugs]);

  const filtered = useMemo(() => {
    let result = members;

    // Text search
    if (query.trim()) {
      const q = query.toLowerCase().replace(/^~\s*/, "");
      result = result.filter((m) => m.name.toLowerCase().replace(/^~\s*/, "").includes(q));
    }

    // Badge/type filter
    switch (filter) {
      case "top25":
        result = result.filter((m) => m.badge === "top25");
        break;
      case "active":
        result = result.filter((m) => m.badge === "active" || m.badge === "top25");
        break;
      case "claimed":
        result = result.filter((m) => !!m.claimedBy);
        break;
      case "withProject":
        result = result.filter((m) => projectSlugSet.has(m.slug));
        break;
    }

    return result;
  }, [members, query, filter, projectSlugSet]);

  const paginated = useMemo(() => filtered.slice(0, page * PAGE_SIZE), [filtered, page]);

  const hasMore = paginated.length < filtered.length;

  const handleFilterChange = (f: Filter) => {
    setFilter(f);
    setPage(1);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setPage(1);
  };

  return (
    <div>
      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <label htmlFor="directory-search" className="sr-only">
            Buscar miembro
          </label>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-mono text-xs pointer-events-none" aria-hidden="true">
            &gt;_
          </span>
          <Input
            id="directory-search"
            value={query}
            onChange={handleQueryChange}
            placeholder="buscar miembro..."
            className="pl-8 font-mono text-sm bg-card border-border focus-visible:ring-emerald-400/50 h-9"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => handleFilterChange(f.value)}
              className={cn(
                "text-xs font-mono px-3 py-1.5 rounded border transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]",
                filter === f.value
                  ? "border-emerald-400/50 text-emerald-400 bg-emerald-400/10"
                  : "border-border text-muted-foreground hover:border-emerald-400/30 hover:text-emerald-400/80"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-xs text-muted-foreground font-mono mb-4">
        {filtered.length === members.length
          ? `${members.length} miembros`
          : `${filtered.length} de ${members.length} miembros`}
        {query && ` para "${query}"`}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground font-mono text-sm">
          <div className="text-emerald-400 mb-2">404</div>
          <div>no se encontraron miembros</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {paginated.map((member) => (
              <MemberCard key={member.slug} member={member} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="font-mono text-sm text-muted-foreground hover:text-emerald-400 transition-interactive border border-border rounded px-4 py-2 hover:border-emerald-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
              >
                cargar más ({filtered.length - paginated.length} restantes)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
