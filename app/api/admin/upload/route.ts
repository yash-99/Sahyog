import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { isSameOrigin } from "@/lib/request";
import { RULES, consume } from "@/lib/rate-limit";
import { buckets, newKey, putObject } from "@/lib/storage";
import { checkImageUpload, safeFileName } from "@/lib/upload";
import { toWebp } from "@/lib/image-processing";

/**
 * Image upload (FR-104, Prompt 2.4): JPG/PNG/WebP only (magic bytes), max 5 MB,
 * resized to max 1920px and converted to WebP with sharp, stored in the media bucket.
 * SECURITY: requires a signed-in user with create permission, same-origin request, rate limited.
 */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const user = (await authorize("create", "content")) ?? (await authorize("create", "campaign"));
  if (!user) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if ((await consume([`upload:user:${user.id}`], RULES.upload)).limited) {
    return NextResponse.json({ error: "Too many uploads. Please wait a few minutes." }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const check = checkImageUpload(buf, file.size);
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

  let processed;
  try {
    processed = await toWebp(buf);
  } catch {
    return NextResponse.json(
      { error: "This image could not be processed. Try a different file." },
      { status: 400 },
    );
  }
  const key = newKey("images", "webp");
  await putObject(buckets.public(), key, processed.data, "image/webp");
  const alt = typeof form.get("alt") === "string" ? String(form.get("alt")).trim().slice(0, 250) : "";
  const asset = await db.asset.create({
    data: {
      key,
      url: `/media/${key}`,
      filename: safeFileName(file.name, "image").replace(/\.(jpe?g|png|webp)$/i, "") + ".webp",
      mimeType: "image/webp",
      width: processed.width,
      height: processed.height,
      sizeBytes: processed.size,
      alt,
      createdById: user.id,
    },
    select: { id: true, url: true, alt: true, width: true, height: true, mimeType: true, sizeBytes: true },
  });
  return NextResponse.json({ asset }, { status: 201 });
}
