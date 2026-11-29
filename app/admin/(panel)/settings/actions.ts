"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { getSetting } from "@/lib/data/site";
import { organization as fallback, type Organization } from "@/content/organization";
import { diffChanges, writeAudit } from "@/lib/audit";
import type { Prisma } from "@/lib/generated/prisma/client";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(150),
  about: z.string().trim().max(800),
  addressLines: z.string().trim().min(5).max(400),
  postalCode: z
    .string()
    .trim()
    .regex(/^(\d{6})?$/, "PIN code must be 6 digits")
    .transform((v) => v || null),
  phoneDisplay: z.string().trim().min(5).max(30),
  phoneTel: z
    .string()
    .trim()
    .regex(/^\+?\d{8,15}$/, "Phone (for calling) must be digits, e.g. +918758988711"),
  email: z.string().trim().email().max(254),
  presence: z.string().trim().max(300),
  whatsappEnabled: z.preprocess((v) => v === "on", z.boolean()),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^(\d{10,15})?$/, "WhatsApp number: digits with country code, e.g. 918758988711"),
});

/** Organisation details (FR-005, FR-084) and WhatsApp button (FR-006). */
export async function saveSettings(formData: FormData) {
  const user = await authorize("update", "site");
  if (!user) redirect("/admin/settings?error=permission");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(`/admin/settings?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const d = parsed.data;
  const before = await getSetting<Organization>("organization", fallback);
  const org = {
    ...fallback,
    ...before,
    name: d.name,
    tagline: d.tagline,
    about: d.about,
    address: {
      ...before.address,
      lines: d.addressLines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      postalCode: d.postalCode,
    },
    phone: { display: d.phoneDisplay, tel: d.phoneTel },
    email: d.email,
    presence: d.presence
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    whatsapp: { enabled: d.whatsappEnabled, number: d.whatsappNumber },
  };
  await db.$transaction([
    db.siteSetting.upsert({
      where: { key: "organization" },
      update: { value: org as unknown as Prisma.InputJsonValue },
      create: { key: "organization", value: org as unknown as Prisma.InputJsonValue },
    }),
    db.siteSetting.upsert({
      where: { key: "whatsapp" },
      update: { value: org.whatsapp },
      create: { key: "whatsapp", value: org.whatsapp },
    }),
  ]);
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "settings",
    entityId: "organization",
    entityLabel: "Organisation settings",
    changes: diffChanges(
      before as unknown as Record<string, unknown>,
      org as unknown as Record<string, unknown>,
    ),
  });
  revalidatePath("/", "layout");
  redirect("/admin/settings?ok=1");
}
