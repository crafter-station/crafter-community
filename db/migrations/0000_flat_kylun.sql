CREATE TYPE "public"."badge" AS ENUM('top25', 'active');--> statement-breakpoint
CREATE TYPE "public"."project_source" AS ENUM('crafter.run', 'github-crafter', 'vercel', 'pages.dev', 'other');--> statement-breakpoint
CREATE TABLE "members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"claimed_by" text,
	"claimed_at" timestamp,
	"message_count" integer DEFAULT 0 NOT NULL,
	"badge" "badge",
	"bio" text,
	"photo_url" text,
	"links" jsonb,
	"phone" text,
	"phone_visible" boolean DEFAULT false NOT NULL,
	"first_seen" text,
	"last_seen" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "members_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"url" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"context" text,
	"author_slug" text,
	"author_name" text,
	"source" "project_source" DEFAULT 'other' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projects_url_unique" UNIQUE("url")
);
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_author_slug_members_slug_fk" FOREIGN KEY ("author_slug") REFERENCES "public"."members"("slug") ON DELETE no action ON UPDATE no action;