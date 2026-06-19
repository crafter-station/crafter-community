# Design · crafter-community

## Arquitectura

```
crafter-community/
├── app/
│   ├── layout.tsx          — RootLayout con ClerkProvider, fuente Geist Mono
│   ├── page.tsx            — Landing
│   ├── directory/
│   │   └── page.tsx        — Directorio (SSR + client search)
│   ├── members/
│   │   └── [slug]/page.tsx — Perfil público
│   ├── projects/
│   │   └── page.tsx        — Showcase proyectos
│   ├── claim/
│   │   └── page.tsx        — Reclamar perfil (auth-gated)
│   ├── me/
│   │   └── page.tsx        — Editar perfil (auth-gated)
│   └── api/
│       ├── members/route.ts
│       └── claim/route.ts
├── components/
│   ├── ui/                 — shadcn primitivos
│   ├── member-card.tsx
│   ├── member-grid.tsx
│   ├── search-bar.tsx
│   ├── filter-bar.tsx
│   ├── claim-flow.tsx
│   ├── profile-editor.tsx
│   └── project-card.tsx
├── db/
│   ├── schema.ts           — Drizzle schema
│   ├── index.ts            — Neon client
│   └── migrations/
├── scripts/
│   ├── parse-chat.ts       — Parser _chat.txt → JSON
│   ├── seed.ts             — Seed Neon DB
│   └── scrape-phones.ts    — Doc: Playwright WhatsApp Web (one-time, manual)
├── data/
│   ├── members.json        — Generado por parse-chat.ts
│   └── projects.json       — Generado por parse-chat.ts
├── lib/
│   ├── utils.ts
│   └── slugify.ts
└── middleware.ts           — Clerk auth middleware
```

## Design System

### Paleta
```
bg-black / #000000       — fondo base
bg-zinc-950 / #09090b    — cards, paneles
bg-zinc-900 / #18181b    — hover states
text-white / #ffffff     — texto primario
text-zinc-400 / #a1a1aa  — texto secundario
text-emerald-400 / #34d399 — acento terminal (prompt, badges)
text-zinc-600 / #52525b  — separadores, bordes
border-zinc-800 / #27272a — bordes de cards
```

### Tipografía
- Fuente: `Geist Mono` (monospace, 100% terminal look)
- Headings: `font-mono font-bold tracking-tight`
- Body: `font-mono text-sm`
- Prompt prefix: `text-emerald-400` `>_`

### Componentes clave

#### MemberCard
```
┌─────────────────────────────┐
│ > shiara              [TOP] │
│   455 msgs · reclamado      │
│   bio corta aquí            │
│   [github] [web] [linkedin] │
└─────────────────────────────┘
```
- Border `border-zinc-800`
- Hover: `border-zinc-600`
- Badge TOP 25: `bg-emerald-400/10 text-emerald-400 border-emerald-400/20`

#### SearchBar
- Input con prefix `>_` en emerald
- Placeholder: `buscar miembro...`
- Filtros: pills/badges toggleables

#### Landing Hero
```
> crafter-community
  439 builders. 25+ proyectos. 1 hub.
  [explorar directorio ↗]
```

### Responsive
- Mobile: lista de 1 col
- Tablet: 2 cols
- Desktop: 3-4 cols grid

## DB Schema (Drizzle)

```typescript
members: {
  id: uuid PK
  name: text NOT NULL          // nombre del chat
  slug: text UNIQUE NOT NULL   // URL-safe
  claimedBy: text              // Clerk userId (null = no reclamado)
  claimedAt: timestamp
  messageCount: integer
  badge: enum('top25', 'active', null)
  bio: text
  photoUrl: text
  links: jsonb                 // { github, twitter, web, linkedin }
  phone: text                  // sembrado, gitignored en seeds
  phoneVisible: boolean DEFAULT false
  createdAt: timestamp
  updatedAt: timestamp
}

projects: {
  id: uuid PK
  url: text NOT NULL
  title: text
  description: text
  authorSlug: text FK members.slug
  source: enum('crafter.run', 'github-crafter', 'vercel', 'pages.dev', 'other')
  createdAt: timestamp
}
```

## Auth Flow (Clerk)

1. Usuario llega a `/claim`
2. Si no autenticado → Clerk modal login
3. Autenticado → form "¿cuál es tu nombre en el grupo?"
4. Búsqueda por nombre → lista de matches
5. Usuario selecciona su entry → POST `/api/claim`
6. API: `UPDATE members SET claimedBy = userId WHERE id = memberId AND claimedBy IS NULL`
7. Redirect a `/me` para editar perfil

## Consideraciones de seguridad
- Phones: sembrados en DB pero `phoneVisible: false` por default
- Solo el miembro que claimó puede ver/editar su phone
- El claim es primero-llega-primero-sirve (liviano, no verificación dura)
- Rate limiting en `/api/claim` por userId
