import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getAllMembers } from "@/lib/members";
import { ClaimFlow } from "./claim-flow";

export const metadata = {
  title: "reclamar perfil · crafter-community",
};

export default async function ClaimPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in?redirect_url=/claim");
  }

  const members = getAllMembers();

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="text-xs text-emerald-400 font-mono mb-1">// claim_profile</div>
        <h1 className="text-2xl font-bold font-mono tracking-tight mb-2" style={{ textWrap: "balance" } as React.CSSProperties}>
          <span className="text-emerald-400">&gt;_</span> reclamar perfil
        </h1>
        <p className="text-sm text-muted-foreground font-mono">
          Buscá tu nombre tal como aparece en el grupo de WhatsApp.
        </p>
      </div>

      <ClaimFlow members={members} userId={userId} />
    </div>
  );
}
