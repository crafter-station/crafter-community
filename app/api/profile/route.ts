import { NextResponse } from "next/server";
import { z } from "zod";

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
const IS_CLERK_CONFIGURED =
  (CLERK_KEY.startsWith("pk_test_") || CLERK_KEY.startsWith("pk_live_")) &&
  CLERK_KEY.length > 30 &&
  !CLERK_KEY.includes("REPLACE_ME");

const ProfileSchema = z.object({
  slug: z.string().min(1).max(100),
  bio: z.string().max(500).optional(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  links: z
    .object({
      github: z.string().url().optional().or(z.literal("")),
      twitter: z.string().url().optional().or(z.literal("")),
      web: z.string().url().optional().or(z.literal("")),
      linkedin: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
  phoneVisible: z.boolean().optional(),
});

export async function PATCH(request: Request) {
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

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { slug, bio, photoUrl, links, phoneVisible } = parsed.data;

  if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("REPLACE_ME")) {
    try {
      const { db, members } = await import("@/db");
      const { eq, and } = await import("drizzle-orm");

      // Verify ownership
      const existing = await db.query.members.findFirst({
        where: eq(members.slug, slug),
      });

      if (!existing) {
        return NextResponse.json({ error: "Miembro no encontrado" }, { status: 404 });
      }

      if (existing.claimedBy !== userId) {
        return NextResponse.json({ error: "No autorizado" }, { status: 403 });
      }

      const cleanLinks = links
        ? Object.fromEntries(Object.entries(links).filter(([, v]) => v && v.length > 0))
        : undefined;

      await db
        .update(members)
        .set({
          bio: bio ?? existing.bio,
          photoUrl: photoUrl || existing.photoUrl,
          links: cleanLinks ?? existing.links,
          phoneVisible: phoneVisible ?? existing.phoneVisible,
          updatedAt: new Date(),
        })
        .where(and(eq(members.slug, slug), eq(members.claimedBy, userId)));

      return NextResponse.json({ ok: true });
    } catch (e) {
      console.error("DB error:", e);
      return NextResponse.json({ error: "Error de base de datos" }, { status: 500 });
    }
  }

  // Fallback: DB not configured
  console.log(`[profile] userId=${userId} updated slug=${slug}`);
  return NextResponse.json({ ok: true, warning: "DB not configured" });
}
