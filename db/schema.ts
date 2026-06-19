import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const badgeEnum = pgEnum("badge", ["top25", "active"]);

export const sourceEnum = pgEnum("project_source", [
  "crafter.run",
  "github-crafter",
  "vercel",
  "pages.dev",
  "other",
]);

export const members = pgTable("members", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  claimedBy: text("claimed_by"),
  claimedAt: timestamp("claimed_at"),
  messageCount: integer("message_count").notNull().default(0),
  badge: badgeEnum("badge"),
  bio: text("bio"),
  photoUrl: text("photo_url"),
  links: jsonb("links").$type<{
    github?: string;
    twitter?: string;
    web?: string;
    linkedin?: string;
  }>(),
  phone: text("phone"),
  phoneVisible: boolean("phone_visible").notNull().default(false),
  firstSeen: text("first_seen"),
  lastSeen: text("last_seen"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  context: text("context"),
  authorSlug: text("author_slug").references(() => members.slug),
  authorName: text("author_name"),
  source: sourceEnum("source").notNull().default("other"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
