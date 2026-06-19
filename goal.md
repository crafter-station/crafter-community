# Goal · crafter-community

## Goal
Un hub web donde la comunidad Crafter Station es visible y cada miembro puede reclamar y editar su propio perfil — sembrado con datos 100% reales del grupo de WhatsApp.

## Por qué importa
La comunidad vive dispersa en un chat de ~9.900 mensajes: no hay un lugar que muestre quién la forma ni qué construye. El hub la vuelve visible y navegable, y al dejar que cada uno reclame su perfil, deja de ser una vitrina estática y pasa a ser de la comunidad.

## Cómo se ve el éxito
- Landing carga < 1s, estética `crafter.run` con *terminal look* (negro, mono, prompt).
- Directorio con **los 387 miembros** que escribieron (con nombre guardado), rankeados por # de mensajes; **top ~25 destacados** (badge de actividad).
- **Búsqueda + filtros** funcionando (por nombre, por actividad, por si tiene proyecto).
- **Auth + reclamar perfil**: un miembro hace login, reclama su entrada y la edita (foto, links, bio, teléfono visible/oculto).
- **Teléfonos**: sembrados desde el grupo en vivo (agent-browser), **ocultos por defecto** hasta que el miembro reclama y opta por mostrarlos; el claim sobreescribe el sembrado.
- Showcase con **≥ 25 proyectos reales** del chat (`*.crafter.run`, `github.com/crafter-station/*`, vercel, pages.dev), con link + autor.
- Cero placeholders: cada dato es verificable contra `_chat.txt` o el sembrado.

## No-goals
- Mensajería / chat en tiempo real dentro del hub.
- App móvil nativa.
- Verificación dura de identidad: el claim es liviano (login → elijo mi entrada).
- Enriquecer perfiles con scraping de RRSS más allá de lo que el miembro comparte.
- Mostrar teléfonos sembrados sin que el miembro haya reclamado.

## Restricciones
- Stack: Next.js + shadcn + Biome + pnpm.
- Auth: Clerk. DB: Postgres (Neon) + Drizzle.
- Seed: parser de `/Users/shiara/Downloads/_chat.txt` (miembros + proyectos) + script one-time de scrape de números con agent-browser sobre WhatsApp Web (corre con la sesión logueada del dueño, no autónomo).
- Branding matchea `crafter.run`, con giro más terminal/mono.
- Repo **privado** en la org `crafter-station`.

## Listo cuando
- [ ] `pnpm dev` corre sin errores.
- [ ] Directorio de los 387 + búsqueda + filtros navegables.
- [ ] Auth + flujo de reclamar y editar perfil funciona end-to-end.
- [ ] Teléfonos ocultos por defecto; visibles solo tras claim.
- [ ] Parser del chat genera JSON de miembros y proyectos; script de scrape documentado.
- [ ] `goal.md`, `plan.md`, `design.md` en Obsidian (y en el repo al crearlo).
