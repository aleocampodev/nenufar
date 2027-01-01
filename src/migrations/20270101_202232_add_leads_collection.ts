import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_interest" AS ENUM('feria', 'collares', 'aretes', 'conjuntos', 'personalizado', 'otro');
  CREATE TYPE "public"."enum_leads_status" AS ENUM('new', 'contacted', 'converted', 'archived');
  CREATE TYPE "public"."enum_leads_source" AS ENUM('home', 'feria-qr', 'shop', 'manual');
  CREATE TABLE "leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"whatsapp" varchar NOT NULL,
  	"interest" "enum_leads_interest" DEFAULT 'feria',
  	"notes" varchar,
  	"status" "enum_leads_status" DEFAULT 'new' NOT NULL,
  	"source" "enum_leads_source" DEFAULT 'home' NOT NULL,
  	"admin_notes" varchar,
  	"consent_accepted" boolean DEFAULT false NOT NULL,
  	"consent_timestamp" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages" ALTER COLUMN "hero_social_links_whatsapp_url" SET DEFAULT 'https://wa.me/?text=Hola%2C%20quisiera%20consultar%20sobre%20las%20joyas%20artesanales%20de%20Nen%C3%BAfar';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_social_links_whatsapp_url" SET DEFAULT 'https://wa.me/?text=Hola%2C%20quisiera%20consultar%20sobre%20las%20joyas%20artesanales%20de%20Nen%C3%BAfar';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "leads_id" integer;
  CREATE INDEX "leads_whatsapp_idx" ON "leads" USING btree ("whatsapp");
  CREATE INDEX "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "leads" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "leads" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_leads_fk";
  
  DROP INDEX "payload_locked_documents_rels_leads_id_idx";
  ALTER TABLE "pages" ALTER COLUMN "hero_social_links_whatsapp_url" SET DEFAULT 'https://wa.me/?text=Hola%2C%20quisiera%20consultar%20sobre%20las%20joyas%20artesanales%20de%20N%C3%A9nufar';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_social_links_whatsapp_url" SET DEFAULT 'https://wa.me/?text=Hola%2C%20quisiera%20consultar%20sobre%20las%20joyas%20artesanales%20de%20N%C3%A9nufar';
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "leads_id";
  DROP TYPE "public"."enum_leads_interest";
  DROP TYPE "public"."enum_leads_status";
  DROP TYPE "public"."enum_leads_source";`)
}
