import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";

import { ContactSubmissions } from "./collections/ContactSubmissions.ts";
import { Guides } from "./collections/Guides.ts";
import { LegalPages } from "./collections/LegalPages.ts";
import { Media } from "./collections/Media.ts";
import { Users } from "./collections/Users.ts";
import { Calculator } from "./globals/Calculator.ts";
import { Faq } from "./globals/Faq.ts";
import { Landing } from "./globals/Landing.ts";
import { Pricing } from "./globals/Pricing.ts";
import { SiteSettings } from "./globals/SiteSettings.ts";
import { assertSafeDatabaseUrl } from "./lib/db-guard.ts";
import { editorFeatures } from "./lib/editor.ts";
import { migrations } from "./migrations/index.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(dirname, "..");

// Development must never reach a remote database (a development run once pushed schema changes
// into production). Refuse to start unless the database is on this machine (src/lib/db-guard.ts).
assertSafeDatabaseUrl(process.env);

const payloadSecret = process.env.PAYLOAD_SECRET;
if (!payloadSecret) {
  throw new Error("PAYLOAD_SECRET is required");
}

export default buildConfig({
  sharp,
  editor: lexicalEditor({ features: editorFeatures }),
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
  collections: [Users, Media, ContactSubmissions, LegalPages, Guides],
  globals: [SiteSettings, Landing, Pricing, Faq, Calculator],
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
  // The schema comes from the migrations in src/migrations, in development too: Payload never
  // pushes schema changes (push: false). Production runs pending migrations when the server starts;
  // locally run `scripts/dev-local.sh npm run payload migrate`. A schema change gets its own
  // migration: `scripts/dev-local.sh npm run payload migrate:create <name>` (see docs/DEPLOY.md).
  db: postgresAdapter({
    push: false,
    pool: {
      connectionString: process.env.DATABASE_URL || "",
      // Fail a read within seconds when the database is unreachable, so pages fall back to the
      // content files in src/content instead of hanging.
      connectionTimeoutMillis: 10_000,
    },
    migrationDir: path.resolve(dirname, "migrations"),
    prodMigrations: migrations,
  }),
  secret: payloadSecret,
});
