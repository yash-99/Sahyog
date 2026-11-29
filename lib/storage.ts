import "server-only";
import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/**
 * S3-compatible storage (local SeaweedFS in development, see D-004).
 * - Public bucket: processed images, streamed to visitors through /media/* (same origin).
 * - Private bucket: resumes and PDFs; served only through permission-checked routes.
 * The storage service itself is not exposed to browsers.
 */
let client: S3Client | null = null;
function s3(): S3Client {
  client ??= new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION ?? "us-east-1",
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    },
  });
  return client;
}

export const buckets = {
  public: () => process.env.S3_PUBLIC_BUCKET ?? "media",
  private: () => process.env.S3_PRIVATE_BUCKET ?? "private",
};

export function newKey(prefix: string, ext: string): string {
  const d = new Date();
  return `${prefix}/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
}

export async function putObject(bucket: string, key: string, body: Buffer, contentType: string) {
  await s3().send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
}

export async function getObject(bucket: string, key: string) {
  const res = await s3().send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  return {
    body: res.Body as unknown as { transformToWebStream(): ReadableStream },
    contentType: res.ContentType ?? "application/octet-stream",
    contentLength: res.ContentLength,
  };
}

export async function deleteObject(bucket: string, key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

/** Only keys we generated (prefix/yyyy/mm/uuid.ext) are accepted when serving files. */
export const SAFE_KEY = /^(images|documents|press|resumes)\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(webp|pdf)$/;
