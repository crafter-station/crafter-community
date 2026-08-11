"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import type { MemberData } from "@/lib/members";
import { cn } from "@/lib/utils";

interface ClaimFlowProps {
  members: MemberData[];
  userId: string;
}

type Step = "search" | "confirm" | "done";

export function ClaimFlow({ members, userId }: ClaimFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("search");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MemberData | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const results = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase().replace(/^~\s*/, "");
    return members
      .filter((m) => {
        // Skip already claimed by someone else
        if (m.claimedBy && m.claimedBy !== userId) return false;
        return m.name.toLowerCase().replace(/^~\s*/, "").includes(q);
      })
      .slice(0, 10);
  }, [members, query, userId]);

  const handleSelect = (member: MemberData) => {
    setSelected(member);
    setStep("confirm");
  };

  const handleClaim = () => {
    if (!selected) return;
    setError("");
    startTransition(async () => {
      try {
        const res = await fetch("/api/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: selected.slug }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Error al reclamar perfil");
          return;
        }
        setStep("done");
        setTimeout(() => router.push("/me"), 1500);
      } catch {
        setError("Error de conexión. Intentá de nuevo.");
      }
    });
  };

  if (step === "done") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-card border border-emerald-400/20 rounded p-6 text-center"
      >
        <div className="text-emerald-400 font-mono text-2xl mb-2" aria-hidden="true">✓</div>
        <div className="font-mono text-sm">Perfil reclamado. Redirigiendo a tu perfil...</div>
      </div>
    );
  }

  if (step === "confirm" && selected) {
    const displayName = selected.name.replace(/^~\s*/, "").trim();
    return (
      <div className="bg-card border border-border rounded p-6">
        <div className="text-xs text-emerald-400 font-mono mb-4">// confirmar claim</div>

        <div className="border border-border rounded p-3 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-sm font-bold">{displayName}</div>
              <div className="text-xs text-muted-foreground font-mono">
                {selected.messageCount} mensajes
              </div>
            </div>
            {selected.badge === "top25" && (
              <span className="text-[10px] font-mono bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded px-1.5 py-0.5">
                TOP
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground font-mono mb-6 leading-relaxed">
          Al reclamar este perfil, podés editarlo: agregar bio, links, foto. El reclamo es liviano —
          si no sos vos, el dueño puede reclamarlo después.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleClaim}
            disabled={isPending}
            className="flex-1 bg-emerald-400 text-black font-mono text-sm font-bold py-2 px-4 rounded hover:bg-emerald-300 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "reclamando..." : "confirmar claim"}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setStep("search");
            }}
            className="border border-border font-mono text-sm py-2 px-4 rounded hover:border-emerald-400/30 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            volver
          </button>
        </div>

        {error && (
          <div className="mt-3 text-xs text-red-400 font-mono border border-red-400/20 rounded p-2">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded p-6">
      <div className="text-xs text-emerald-400 font-mono mb-4">// buscar_nombre</div>

      <div className="relative mb-4">
        <label htmlFor="claim-search" className="sr-only">
          Tu nombre en el grupo
        </label>
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-mono text-xs pointer-events-none" aria-hidden="true">
          &gt;_
        </span>
        <Input
          id="claim-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="tu nombre en el grupo..."
          autoFocus
          className="pl-8 font-mono text-sm bg-background border-border focus-visible:ring-emerald-400/50 h-9"
        />
      </div>

      {query.length >= 2 && results.length === 0 && (
        <div className="text-xs text-muted-foreground font-mono py-4 text-center">
          no encontrado · probá con otro nombre o parte de él
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-1">
          {results.map((m) => {
            const name = m.name.replace(/^~\s*/, "").trim();
            const alreadyMine = m.claimedBy === userId;
            return (
              <button
                key={m.slug}
                type="button"
                onClick={() => handleSelect(m)}
                className={cn(
                  "w-full text-left flex items-center justify-between px-3 py-2.5 rounded border transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98]",
                  alreadyMine
                    ? "border-emerald-400/30 bg-emerald-400/5"
                    : "border-border hover:border-emerald-400/30 hover:bg-card/80"
                )}
              >
                <div>
                  <div className="font-mono text-sm">{name}</div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {m.messageCount} msgs
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {m.badge === "top25" && (
                    <span className="text-[10px] font-mono text-emerald-400">TOP</span>
                  )}
                  {alreadyMine && (
                    <span className="text-[10px] font-mono text-emerald-400 border border-emerald-400/20 rounded px-1.5 py-0.5">
                      tuyo
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground font-mono">
          Solo aparecen miembros que escribieron en el grupo. Los teléfonos sembrados quedan ocultos
          hasta que reclamás y habilitás su visibilidad.
        </p>
      </div>
    </div>
  );
}
