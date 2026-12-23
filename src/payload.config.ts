import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";

import { ContactSubmissions } from "./collections/ContactSubmissions.ts";
import { LegalPages } from "./collections/LegalPages.ts";
import { Media } from "./collections/Media.ts";
import { Users } from "./collections/Users.ts";
import { AppPreview } from "./globals/AppPreview.ts";
import { ContactInfo } from "./globals/ContactInfo.ts";
import { FAQ } from "./globals/FAQ.ts";
import { Features } from "./globals/Features.ts";
import { FinalCTA } from "./globals/FinalCTA.ts";
import { Hero } from "./globals/Hero.ts";
import { MigrationNotice } from "./globals/MigrationNotice.ts";
import { Pricing } from "./globals/Pricing.ts";
import { SiteSettings } from "./globals/SiteSettings.ts";
import { SocialProof } from "./globals/SocialProof.ts";
import { TrustSection } from "./globals/TrustSection.ts";
import { assertSafeDatabaseUrl } from "./lib/db-guard.ts";
import { migrations } from "./migrations/index.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(dirname, "..");

// Outside production Payload pushes schema changes into the database it connects to. Refuse to
// start unless that database is on this machine (see src/lib/db-guard.ts).
assertSafeDatabaseUrl(process.env);

const payloadSecret = process.env.PAYLOAD_SECRET;
if (!payloadSecret) {
  throw new Error("PAYLOAD_SECRET is required");
}

export default buildConfig({
  sharp,
  editor: lexicalEditor({}),
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: rootDir,
      importMapFile: path.resolve(dirname, "app/(payload)/admin/importMap.js"),
    },
    components: {
      graphics: {
        Logo: { path: "/src/components/payload/Logo.tsx" },
        Icon: { path: "/src/components/payload/Icon.tsx" },
      },
    },
    meta: {
      titleSuffix: " | Paušalni Prihodi Admin",
    },
  },
  collections: [Users, Media, ContactSubmissions, LegalPages],
  globals: [
    SiteSettings,
    Hero,
    Features,
    TrustSection,
    AppPreview,
    SocialProof,
    Pricing,
    FAQ,
    FinalCTA,
    MigrationNotice,
    ContactInfo,
  ],
  // Store uploaded media in S3 when configured (same bucket/credentials as the app, under a
  // `website-media` prefix). Falls back to local disk when S3_BUCKET is unset, so local dev needs no S3.
  plugins: process.env.S3_BUCKET
    ? [
        s3Storage({
          collections: { media: { prefix: "website-media" } },
          bucket: process.env.S3_BUCKET,
          config: {
            region: process.env.S3_REGION || "us-east-1",
            ...(process.env.S3_ENDPOINT
              ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true }
              : {}),
            credentials: {
              accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
              secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
            },
          },
        }),
      ]
    : [],
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  // Development changes the schema automatically (push, local database only: see the guard above).
  // Production never pushes; it runs the migrations in src/migrations when the server starts.
  // After the schema is final: `scripts/dev-local.sh npm run payload migrate:create <name>`, then
  // read docs/DEPLOY.md before deploying.
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || "",
    },
    migrationDir: path.resolve(dirname, "migrations"),
    prodMigrations: migrations,
  }),
  secret: payloadSecret,
});
