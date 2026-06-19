"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MemberData } from "@/lib/members";

interface ProfileEditorProps {
  member: MemberData;
}

export function ProfileEditor({ member }: ProfileEditorProps) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    bio: member.bio ?? "",
    photoUrl: member.photoUrl ?? "",
    github: member.links?.github ?? "",
    twitter: member.links?.twitter ?? "",
    web: member.links?.web ?? "",
    linkedin: member.links?.linkedin ?? "",
    phoneVisible: member.phoneVisible ?? false,
  });

  const handleChange =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSaved(false);
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleToggle = (key: keyof typeof form) => () => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    startTransition(async () => {
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: member.slug,
            bio: form.bio,
            photoUrl: form.photoUrl,
            links: {
              github: form.github,
              twitter: form.twitter,
              web: form.web,
              linkedin: form.linkedin,
            },
            phoneVisible: form.phoneVisible,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Error al guardar");
          return;
        }
        setSaved(true);
      } catch {
        setError("Error de conexión.");
      }
    });
  };

  const displayName = member.name.replace(/^~\s*/, "").trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Identity (read-only) */}
      <div className="bg-card border border-border rounded p-4">
        <div className="text-xs text-emerald-400 font-mono mb-3">// identity</div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono font-bold">{displayName}</div>
            <div className="text-xs text-muted-foreground font-mono">
              {member.messageCount} mensajes · /members/{member.slug}
            </div>
          </div>
          {member.badge === "top25" && (
            <span className="text-[10px] font-mono bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded px-1.5 py-0.5">
              TOP 25
            </span>
          )}
        </div>
      </div>

      {/* Bio */}
      <div>
        <Label htmlFor="profile-bio" className="font-mono text-xs text-muted-foreground mb-1.5 block">bio</Label>
        <textarea
          id="profile-bio"
          value={form.bio}
          onChange={handleChange("bio")}
          placeholder="qué construís, qué sabés, qué buscás..."
          rows={3}
          className="w-full bg-card border border-border rounded p-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus-visible:border-emerald-400/50 focus-visible:ring-2 focus-visible:ring-ring/50 resize-none transition-colors duration-150"
        />
      </div>

      {/* Photo */}
      <div>
        <Label htmlFor="profile-photo" className="font-mono text-xs text-muted-foreground mb-1.5 block">foto (URL)</Label>
        <Input
          id="profile-photo"
          value={form.photoUrl}
          onChange={handleChange("photoUrl")}
          placeholder="https://..."
          className="font-mono text-sm bg-card border-border focus-visible:ring-emerald-400/50 h-9"
        />
      </div>

      {/* Links */}
      <div>
        <div className="text-xs text-emerald-400 font-mono mb-3">// links</div>
        <div className="space-y-3">
          {[
            { key: "github" as const, label: "github", placeholder: "https://github.com/..." },
            { key: "web" as const, label: "web", placeholder: "https://..." },
            { key: "twitter" as const, label: "twitter / x", placeholder: "https://x.com/..." },
            {
              key: "linkedin" as const,
              label: "linkedin",
              placeholder: "https://linkedin.com/in/...",
            },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <Label htmlFor={`profile-link-${key}`} className="font-mono text-xs text-muted-foreground mb-1 block">{label}</Label>
              <Input
                id={`profile-link-${key}`}
                value={form[key]}
                onChange={handleChange(key)}
                placeholder={placeholder}
                className="font-mono text-sm bg-card border-border focus-visible:ring-emerald-400/50 h-9"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Phone visibility */}
      <div className="bg-card border border-border rounded p-4">
        <div className="text-xs text-emerald-400 font-mono mb-2">// teléfono</div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-sm">mostrar teléfono</div>
            <div className="text-xs text-muted-foreground font-mono">
              {form.phoneVisible
                ? "visible para otros miembros reclamados"
                : "oculto (por defecto)"}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.phoneVisible}
            aria-label="mostrar teléfono"
            onClick={handleToggle("phoneVisible")}
            className={`relative w-10 h-5 rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
              form.phoneVisible ? "bg-emerald-400" : "bg-zinc-700"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-150 ${
                form.phoneVisible ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
        {member.phone ? (
          <div className="text-xs text-muted-foreground font-mono mt-2">
            número sembrado: {form.phoneVisible ? member.phone : "•••••••••"}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground/50 font-mono mt-2 italic">
            sin número sembrado — podés agregarlo cuando te quieras
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-400 text-black font-mono text-sm font-bold py-2 px-5 rounded hover:bg-emerald-300 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "guardando..." : "guardar cambios"}
        </button>
        {saved && <span className="text-xs text-emerald-400 font-mono">✓ guardado</span>}
        {error && <span className="text-xs text-red-400 font-mono">{error}</span>}
      </div>
    </form>
  );
}
