/**
 * Creates the local S3 buckets if missing (idempotent). Run via `npm run setup:storage`.
 * Public bucket: anonymous read is granted by docker/seaweedfs/s3.json (media only).
 * Private bucket: no anonymous access; files are served via short-lived signed URLs.
 */
import "dotenv/config";
import { CreateBucketCommand, HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";

const client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
});

async function ensure(bucket: string) {
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
    console.log(`bucket "${bucket}" exists`);
  } catch {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
    console.log(`bucket "${bucket}" created`);
  }
}

async function main() {
  for (let attempt = 1; attempt <= 15; attempt++) {
    try {
      await ensure(process.env.S3_PUBLIC_BUCKET ?? "media");
      await ensure(process.env.S3_PRIVATE_BUCKET ?? "private");
      return;
    } catch (err) {
      if (attempt === 15) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

main().catch((err) => {
  console.error("Storage setup failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
