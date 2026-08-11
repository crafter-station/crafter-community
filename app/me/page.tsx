import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllMembers, type MemberData } from "@/lib/members";
import { ProfileEditor } from "./profile-editor";

export const metadata = {
  title: "mi perfil · crafter-community",
};

const IS_DB_CONFIGURED =
  !!process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("REPLACE_ME");

async function getMyMember(userId: string): Promise<MemberData | undefined> {
  if (IS_DB_CONFIGURED) {
    try {
      const { db, members } = await import("@/db");
      const { eq } = await import("drizzle-orm");

      const row = await db.query.members.findFirst({
        where: eq(members.claimedBy, userId),
      });

      if (!row) return undefined;

      return {
        name: row.name,
        slug: row.slug,
        messageCount: row.messageCount,
        badge: row.badge ?? null,
        firstSeen: row.firstSeen ?? "",
        lastSeen: row.lastSeen ?? "",
        bio: row.bio ?? undefined,
        photoUrl: row.photoUrl ?? undefined,
        links: (row.links as MemberData["links"]) ?? undefined,
        phone: row.phone ?? null,
        phoneVisible: row.phoneVisible,
        claimedBy: row.claimedBy ?? null,
      };
    } catch (e) {
      console.error("[me] DB query failed:", e);
    }
  }

  // Fallback: static JSON (no claimedBy field, so returns undefined until DB is configured)
  const allMembers = getAllMembers();
  return allMembers.find((m) => m.claimedBy === userId);
}

export default async function MePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in?redirect_url=/me");
  }

  const myMember = await getMyMember(userId);

  if (!myMember) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-card border border-border rounded p-6 text-center">
          <div className="text-xs text-emerald-400 font-mono mb-3">// no_profile_found</div>
          <p className="text-sm font-mono text-muted-foreground mb-4">
            No tenés un perfil reclamado todavía.
          </p>
          <Link
            href="/claim"
            className="inline-flex items-center gap-2 bg-emerald-400 text-black font-mono text-sm font-bold px-4 py-2 rounded hover:bg-emerald-300 transition-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            reclamar perfil →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="text-xs text-emerald-400 font-mono mb-1">// my_profile</div>
        <h1
          className="text-2xl font-bold font-mono tracking-tight mb-2"
          style={{ textWrap: "balance" }}
        >
          <span className="text-emerald-400">&gt;_</span> tu perfil
        </h1>
        <p className="text-sm text-muted-foreground font-mono">
          Editar{" "}
          <Link
            href={`/members/${myMember.slug}`}
            className="text-emerald-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
          >
            /members/{myMember.slug}
          </Link>
        </p>
      </div>

      <ProfileEditor member={myMember} />
    </div>
  );
}
