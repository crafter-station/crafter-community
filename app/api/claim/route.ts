import { NextResponse } from "next/server";
import { z } from "zod";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const IS_CLERK_CONFIGURED =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

const ClaimSchema = z.object({
  slug: z.string().min(1).max(100),
});

export async function POST(request: Request) {
  if (!IS_CLERK_CONFIGURED) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { auth } = await import("@clerk/nextjs/server");
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const parsed = ClaimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { slug } = parsed.data;

  // When DB is configured: update the member's claimedBy in Neon
  if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("REPLACE_ME")) {
    try {
      const { db, members } = await import("@/db");
      const { eq, and } = await import("drizzle-orm");

      // Check if member exists and is not already claimed by someone else
      const existing = await db.query.members.findFirst({
        where: eq(members.slug, slug),
      });

      if (!existing) {
        return NextResponse.json({ error: "Miembro no encontrado" }, { status: 404 });
      }

      if (existing.claimedBy && existing.claimedBy !== userId) {
        return NextResponse.json(
          { error: "Este perfil ya fue reclamado por otro usuario" },
          { status: 409 }
        );
      }

      await db
        .update(members)
        .set({
          claimedBy: userId,
          claimedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(members.slug, slug)));

      return NextResponse.json({ ok: true, slug });
    } catch (e) {
      console.error("DB error:", e);
      return NextResponse.json({ error: "Error de base de datos" }, { status: 500 });
    }
  }

  // Fallback: DB not configured yet — return success for local dev
  console.log(`[claim] userId=\${userId} claimed slug=\${slug} (DB not configured)`);
  return NextResponse.json({ ok: true, slug, warning: "DB not configured" });
}
