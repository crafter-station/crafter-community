# Plan · crafter-community

## Pasos de ejecución

### 1. Parser del chat (scripts/parse-chat.ts)
- Regex para parsear cada línea del formato WhatsApp: `[DD/MM/YY, HH:MM:SS AM/PM] Nombre: mensaje`
- Extraer todos los miembros únicos con count de mensajes
- Identificar proyectos: URLs de `*.crafter.run`, `github.com/crafter-station/*`, `*.vercel.app`, `*.pages.dev` con su autor y contexto
- Output: `data/members.json` y `data/projects.json`
- El parser corre en build time con `tsx scripts/parse-chat.ts`

### 2. Scaffold Next.js + tooling
- `pnpm create next-app@latest crafter-community --typescript --tailwind --app --no-src-dir --no-git --eslint`
- Instalar y configurar Biome (reemplaza ESLint/Prettier)
- Instalar shadcn/ui con tema dark custom (negro/mono/terminal)
- Instalar Drizzle ORM + Neon serverless
- Instalar Clerk para auth

### 3. DB Schema (Drizzle / Neon)
```
members            — id, name (del chat), slug, claimedBy (clerk userId), phone (oculto), bio, photo, links[], projectsOptIn, messageCount, badge
projects           — id, url, title, author (member slug), source (crafter.run / github / vercel)
claim_requests     — id, memberId, clerkUserId, createdAt
```

### 4. Seed script (scripts/seed.ts)
- Lee `data/members.json` y `data/projects.json`
- Inserta en Neon con upsert (idempotente)
- Phones sembrados desde el grupo quedan `phoneVisible: false` hasta claim

### 5. Páginas y rutas
- `/` — Landing: hero terminal, stats (N miembros, N proyectos), CTA
- `/directory` — Directorio paginado (SSR, 439 miembros), búsqueda + filtros
- `/members/[slug]` — Perfil público del miembro
- `/claim` — Auth-gated: buscar tu nombre, reclamar perfil
- `/me` — Auth-gated: editar perfil propio (bio, links, foto, phone visibility)
- `/projects` — Showcase de ≥25 proyectos reales
- `/api/members` — JSON endpoint para search/filter
- `/api/claim` — POST para reclamar perfil

### 6. Componentes clave
- `MemberCard` — nombre, badge actividad, # mensajes, links
- `MemberGrid` / `MemberList`
- `SearchBar` con filtros (nombre, actividad, tiene proyecto)
- `ClaimFlow` — stepper: login → buscar → confirmar claim
- `ProfileEditor` — form con bio, links, phone toggle

### 7. Auth flow (Clerk)
- Middleware protege `/claim` y `/me`
- After claim: userId queda en `members.claimedBy`
- Solo el miembro que claimó puede editar su perfil

### 8. Script scrape de teléfonos (documentado, no ejecutado)
- `scripts/scrape-phones.ts` — usa Playwright para abrir WhatsApp Web
- Itera sobre los 439 miembros, extrae número del perfil
- Guarda en `data/phones.json` (gitignored)
- Este script requiere sesión activa del dueño

### 9. Repo + PR
- `gh repo create crafter-station/crafter-community --private`
- Rama `commit-and-pr`
- Draft PR hacia `main`

## Orden de implementación
1. Parser → JSON
2. Scaffold + tooling
3. DB schema + seed
4. Landing + Directory
5. Auth + Claim flow
6. Profile editor
7. Projects showcase
8. Documentar scrape script
9. Repo + PR
