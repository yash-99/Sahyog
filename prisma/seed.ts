/**
 * Seed script (local development). Loads organisation content from content/*.ts (source: docs/ShayogDetails.pdf)
 * plus clearly marked PLACEHOLDER records for sections the organisation has not supplied yet.
 *
 * WARNING: this resets all content tables in the database named by DATABASE_URL. Users are upserted.
 * It refuses to run when NODE_ENV=production.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PrismaClient, type Prisma } from "../lib/generated/prisma/client";
import { organization } from "../content/organization";
import { mainNavigation, footerLegalLinks, footerQuickLinks } from "../content/navigation";
import { programmes } from "../content/programmes";
import { statistics, homepageStatKeys } from "../content/statistics";
import { campaigns } from "../content/campaigns";
import { pages } from "../content/pages";
import {
  accreditations,
  galleryImages,
  governmentSchemes,
  heroSlides,
  partners,
  sdgGoals,
} from "../content/homepage";
import { doc, h2, p } from "../lib/richtext-builders";
import { placeholderPdf } from "./seed-helpers";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed with NODE_ENV=production.");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
});
const PRIVATE_BUCKET = process.env.S3_PRIVATE_BUCKET ?? "private";
const now = new Date();
const daysFromNow = (n: number) => new Date(now.getTime() + n * 86400000);
const json = (v: unknown) => v as Prisma.InputJsonValue;
const PLACEHOLDER = "Placeholder text: awaiting content from the organisation.";

// IST day boundaries (same rule as lib/scheduling.ts)
const IST = 330 * 60 * 1000;
const istStart = (ymd: string) => new Date(Date.parse(`${ymd}T00:00:00Z`) - IST);
const istEnd = (ymd: string) => new Date(istStart(ymd).getTime() + 86400000 - 1);

const assetCache = new Map<string, string>();
async function asset(src: string, alt: string): Promise<string> {
  const cached = assetCache.get(src);
  if (cached) return cached;
  const filename = src.split("/").pop()!;
  const ext = filename.split(".").pop()!.toLowerCase();
  const created = await db.asset.create({
    data: { url: src, filename, mimeType: ext === "png" ? "image/png" : "image/jpeg", alt },
  });
  assetCache.set(src, created.id);
  return created.id;
}

async function uploadPdf(prefix: string, lines: string[]) {
  const body = placeholderPdf(lines);
  const d = new Date();
  const key = `${prefix}/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.pdf`;
  try {
    await s3.send(
      new PutObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key, Body: body, ContentType: "application/pdf" }),
    );
    return { fileKey: key, fileSize: body.length };
  } catch {
    console.warn(
      `  ! Could not upload placeholder PDF (is storage running?). ${prefix} saved without a file.`,
    );
    return { fileKey: null, fileSize: null };
  }
}

async function reset() {
  // Order respects foreign keys. Users and audit logs are kept.
  await db.$transaction([
    db.slugRedirect.deleteMany(),
    db.navigationItem.deleteMany(),
    db.galleryItem.deleteMany(),
    db.heroSlide.deleteMany(),
    db.statistic.deleteMany(),
    db.campaign.deleteMany(),
    db.story.deleteMany(),
    db.blogPost.deleteMany(),
    db.tag.deleteMany(),
    db.pressRelease.deleteMany(),
    db.mediaCoverage.deleteMany(),
    db.video.deleteMany(),
    db.document.deleteMany(),
    db.person.deleteMany(),
    db.milestone.deleteMany(),
    db.partner.deleteMany(),
    db.accreditation.deleteMany(),
    db.location.deleteMany(),
    db.formSubmission.deleteMany(),
    db.jobPosting.deleteMany(),
    db.event.deleteMany(),
    db.sdgGoal.deleteMany(),
    db.governmentScheme.deleteMany(),
    db.homepageSection.deleteMany(),
    db.socialLink.deleteMany(),
    db.siteSetting.deleteMany(),
    db.subscriber.deleteMany(),
    db.programme.updateMany({ data: { parentId: null } }),
    db.programme.deleteMany(),
    db.page.deleteMany(),
    db.asset.deleteMany(),
    db.rateLimitHit.deleteMany(),
  ]);
}

async function seedUsers() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const devPassword = process.env.SEED_DEV_PASSWORD;
  if (!adminEmail || !adminPassword || !devPassword) {
    throw new Error(
      "Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SEED_DEV_PASSWORD in .env (npm run setup:local).",
    );
  }
  const opts = { memoryCost: 19456, timeCost: 2, parallelism: 1 };
  const users = [
    {
      email: adminEmail.toLowerCase(),
      name: "Site Administrator",
      role: "SUPER_ADMIN" as const,
      password: adminPassword,
    },
    { email: "editor@sahyog.local", name: "Content Editor", role: "EDITOR" as const, password: devPassword },
    {
      email: "fundraising@sahyog.local",
      name: "Fundraising Lead",
      role: "FUNDRAISING" as const,
      password: devPassword,
    },
    {
      email: "finance@sahyog.local",
      name: "Finance Reviewer",
      role: "FINANCE" as const,
      password: devPassword,
    },
    { email: "viewer@sahyog.local", name: "Viewer", role: "VIEWER" as const, password: devPassword },
  ];
  for (const u of users) {
    const passwordHash = await hash(u.password, opts);
    await db.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, passwordHash, active: true },
      create: { email: u.email, name: u.name, role: u.role, passwordHash },
    });
  }
  return users.map(({ email, role }) => ({ email, role }));
}

async function seedProgrammes() {
  const ids = new Map<string, string>();
  for (const [i, pr] of programmes.entries()) {
    const created = await db.programme.create({
      data: {
        name: pr.name,
        slug: pr.slug,
        summary: pr.summary,
        body: json(pr.body),
        heroImageId: await asset(pr.heroImage.src, pr.heroImage.alt),
        displayOrder: i,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
    ids.set(pr.slug, created.id);
    for (const [j, sp] of pr.subProgrammes.entries()) {
      await db.programme.create({
        data: {
          name: sp.name,
          slug: sp.slug,
          summary: sp.summary,
          body: json(doc(p(sp.summary))),
          heroImageId: sp.image ? await asset(sp.image.src, sp.image.alt) : null,
          parentId: created.id,
          displayOrder: j,
          status: "PUBLISHED",
          publishedAt: now,
        },
      });
    }
  }
  const statProgramme: Record<string, string> = {
    schools: "education",
    infrastructure: "infrastructure-development",
    "solar-lights": "environment-conservation",
  };
  for (const [i, s] of statistics.entries()) {
    await db.statistic.create({
      data: {
        key: s.key,
        label: s.label,
        value: s.value,
        suffix: s.suffix ?? null,
        showOnHomepage: homepageStatKeys.includes(s.key),
        displayOrder: i,
        programmeId: statProgramme[s.key] ? ids.get(statProgramme[s.key]) : null,
        valueUpdatedAt: new Date(`${s.updatedAt}T00:00:00+05:30`),
      },
    });
  }
  return ids;
}

async function seedCampaigns(programmeIds: Map<string, string>) {
  for (const c of campaigns) {
    await db.campaign.create({
      data: {
        title: c.title,
        slug: c.slug,
        description: c.description,
        story: json(c.story),
        imageId: c.image ? await asset(c.image.src, c.image.alt) : null,
        startDate: istStart(c.startDate),
        endDate: istEnd(c.endDate),
        featured: c.featured,
        programmeId: c.programme ? programmeIds.get(c.programme.slug) : null,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }
  // An ended sample campaign so the archive page has content.
  await db.campaign.create({
    data: {
      title: "World Environment Day drive (sample, ended)",
      slug: "world-environment-day-drive",
      description: "A sample ended campaign that shows how past campaigns appear in the archive.",
      story: json(doc(p("Placeholder text: describe what this campaign achieved."))),
      imageId: await asset(
        "/images/org/programmes/environment-conservation/day-celebrations.jpg",
        "Students gathered for an environment day celebration",
      ),
      startDate: istStart("2026-06-01"),
      endDate: istEnd("2026-06-10"),
      featured: false,
      programmeId: programmeIds.get("environment-conservation"),
      status: "PUBLISHED",
      publishedAt: istStart("2026-05-25"),
    },
  });
}

async function seedPages() {
  for (const pg of pages) {
    await db.page.create({
      data: {
        title: pg.title,
        slug: pg.slug,
        summary: pg.summary,
        body: json(pg.body),
        heroImageId: pg.heroImage ? await asset(pg.heroImage.src, pg.heroImage.alt) : null,
        metaTitle: pg.seo?.metaTitle,
        metaDescription: pg.seo?.metaDescription,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }
  // FR-090 / FR-092: legal pages. TODO: Legal review required. No legal wording is invented here.
  const legal = (title: string, sections: string[]) =>
    doc(
      p("PLACEHOLDER: this page is awaiting legal review. TODO: Legal review required."),
      ...sections.flatMap((s) => [
        h2(s),
        p(
          `Placeholder: ${s.toLowerCase()} text to be provided by the organisation's legal counsel. TODO: Legal review required.`,
        ),
      ]),
    );
  await db.page.createMany({
    data: [
      {
        title: "Privacy Policy",
        slug: "privacy-policy",
        summary: "How we collect, use and protect personal information.",
        body: json(
          legal("Privacy Policy", [
            "Information we collect",
            "How we use information",
            "Cookies",
            "Data retention",
            "Your rights and data deletion requests",
            "Contact",
          ]),
        ),
        status: "PUBLISHED",
        publishedAt: now,
      },
      {
        title: "Terms and Conditions",
        slug: "terms",
        summary: "Terms of use for this website.",
        body: json(
          legal("Terms and Conditions", [
            "Use of this website",
            "Intellectual property and copyright",
            "External links",
            "Limitation of liability",
            "Changes to these terms",
          ]),
        ),
        status: "PUBLISHED",
        publishedAt: now,
      },
    ],
  });
}

async function seedHomepage() {
  for (const [i, s] of heroSlides.entries()) {
    await db.heroSlide.create({
      data: {
        headline: s.headline,
        subtext: s.subtext,
        imageId: await asset(s.image.src, s.image.alt),
        ctaLabel: s.cta.label,
        ctaHref: s.cta.href,
        displayOrder: i,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }
  for (const [i, a] of accreditations.entries()) {
    await db.accreditation.create({
      data: {
        title: a.title,
        description: `${a.description} (placeholder)`,
        displayOrder: i,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }
  for (const [i, pt] of partners.entries()) {
    await db.partner.create({
      data: {
        name: pt.name,
        logoId: await asset(pt.logo.src, pt.logo.alt),
        url: pt.url ?? null,
        category: pt.category ?? null,
        displayOrder: i,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }
  await db.sdgGoal.createMany({
    data: sdgGoals.map((g, i) => ({
      number: g.number,
      title: g.title,
      color: g.color,
      relatedTo: g.relatedTo,
      displayOrder: i,
    })),
  });
  await db.governmentScheme.createMany({
    data: governmentSchemes.map((g, i) => ({ name: g.name, alignment: g.alignment, displayOrder: i })),
  });
  const sections: [string, string][] = [
    ["hero", "Hero carousel"],
    ["impact", "Impact counter"],
    ["programmes", "Thrust areas"],
    ["campaigns", "Featured campaigns"],
    ["accreditations", "Accreditations"],
    ["partners", "Partners"],
    ["sdgs", "SDG goals"],
    ["schemes", "Government schemes"],
    ["get-involved", "Ways to partner"],
  ];
  await db.homepageSection.createMany({
    data: sections.map(([key, label], i) => ({ key, label, displayOrder: i })),
  });
  for (const [i, g] of galleryImages.entries()) {
    await db.galleryItem.create({
      data: { imageId: await asset(g.src, g.alt), displayOrder: i, status: "PUBLISHED", publishedAt: now },
    });
  }
}

async function seedNavigation() {
  for (const [i, item] of mainNavigation.entries()) {
    const parent = await db.navigationItem.create({
      data: { location: "HEADER", label: item.label, url: item.href ?? null, displayOrder: i },
    });
    for (const [j, child] of (item.children ?? []).entries()) {
      await db.navigationItem.create({
        data: {
          location: "HEADER",
          label: child.label,
          url: child.href ?? null,
          parentId: parent.id,
          displayOrder: j,
        },
      });
    }
  }
  await db.navigationItem.createMany({
    data: [
      ...footerQuickLinks.map((l, i) => ({
        location: "FOOTER_QUICK" as const,
        label: l.label,
        url: l.href,
        displayOrder: i,
      })),
      ...footerLegalLinks.map((l, i) => ({
        location: "FOOTER_LEGAL" as const,
        label: l.label,
        url: l.href,
        displayOrder: i,
      })),
    ],
  });
  await db.siteSetting.createMany({
    data: [
      { key: "organization", value: json(organization) },
      { key: "whatsapp", value: json(organization.whatsapp) },
      { key: "getInvolvedCta", value: json({ label: "Get Involved", href: "/get-involved" }) },
      {
        key: "newsletterConsent",
        value: json({
          // TODO(org): consent wording must be reviewed by the organisation (Prompt 4.4).
          text: "I agree to receive email updates from Sahyog Vikas Foundation and understand I can unsubscribe at any time. (Placeholder consent text pending review.)",
        }),
      },
    ],
  });
}

async function seedMediaAndResources(programmeIds: Map<string, string>) {
  const storyImg = async (path: string, alt: string) => asset(`/images/org/programmes/${path}`, alt);
  const stories = [
    {
      title: "A new classroom brings learning to life (placeholder story)",
      slug: "new-classroom-brings-learning-to-life",
      category: "Education",
      programme: "education",
      img: await storyImg("education/bal-kalarav.jpg", "A colourful Bal Kalarav classroom"),
    },
    {
      title: "Reviving the village pond (placeholder story)",
      slug: "reviving-the-village-pond",
      category: "Water Conservation",
      programme: "water-conservation",
      img: await storyImg("water-conservation/pond-development.jpg", "A revived village pond"),
    },
    {
      title: "Lighting up rural roads with solar power (placeholder story)",
      slug: "lighting-up-rural-roads",
      category: "Environment",
      programme: "environment-conservation",
      img: await storyImg("environment-conservation/solar-lights.png", "A solar streetlight in a village"),
    },
    {
      title: "Eye camp brings free spectacles to the community (placeholder story)",
      slug: "eye-camp-free-spectacles",
      category: "Health",
      programme: "health",
      img: await storyImg("health/health-camps.jpg", "People being screened at an eye camp"),
    },
  ];
  for (const [i, s] of stories.entries()) {
    await db.story.create({
      data: {
        title: s.title,
        slug: s.slug,
        category: s.category,
        excerpt: "Placeholder story summary. Replace with a real story of change from the field.",
        imageId: s.img,
        body: json(
          doc(
            p(PLACEHOLDER),
            p("Placeholder: describe the challenge, what changed, and the people involved (with consent)."),
          ),
        ),
        author: "Sahyog Vikas Foundation",
        programmeId: programmeIds.get(s.programme),
        status: "PUBLISHED",
        publishedAt: daysFromNow(-10 - i * 7),
      },
    });
  }
  const tagNames = ["Education", "Water", "Community", "Environment"];
  const tags = await Promise.all(
    tagNames.map((name) => db.tag.create({ data: { name, slug: name.toLowerCase() } })),
  );
  const posts = [
    {
      title: "Why foundational literacy matters (placeholder post)",
      slug: "why-foundational-literacy-matters",
      category: "Education",
      tags: [0, 2],
    },
    {
      title: "Five ways villages can save water (placeholder post)",
      slug: "five-ways-villages-can-save-water",
      category: "Water",
      tags: [1, 2],
    },
    {
      title: "Planting for the future (placeholder post)",
      slug: "planting-for-the-future",
      category: "Environment",
      tags: [3],
    },
  ];
  for (const [i, bp] of posts.entries()) {
    const body = doc(p(PLACEHOLDER), p("Placeholder paragraph for the blog post body. ".repeat(20)));
    await db.blogPost.create({
      data: {
        title: bp.title,
        slug: bp.slug,
        category: bp.category,
        author: "Communications Team",
        excerpt: "Placeholder blog summary.",
        body: json(body),
        readingTime: 1,
        coverImageId:
          i === 0 ? await storyImg("education/nipun.jpg", "Students in a Nipun project class") : null,
        tags: { connect: bp.tags.map((t) => ({ id: tags[t].id })) },
        status: "PUBLISHED",
        publishedAt: daysFromNow(-5 - i * 9),
      },
    });
  }
  // A draft post to demonstrate that drafts are not public.
  await db.blogPost.create({
    data: {
      title: "Draft post (not public)",
      slug: "draft-post-not-public",
      category: "Community",
      author: "Communications Team",
      body: json(doc(p("This draft should return 404 on the public site."))),
      status: "DRAFT",
    },
  });

  const press = await uploadPdf("press", [
    "Placeholder press release",
    "Sahyog Vikas Foundation",
    "Replace with the real press release PDF.",
  ]);
  await db.pressRelease.create({
    data: {
      title: "Sahyog Vikas Foundation launches new website (placeholder)",
      slug: "new-website-launch",
      summary: "Placeholder press release summary.",
      fileKey: press.fileKey,
      fileName: press.fileKey ? "press-release-placeholder.pdf" : null,
      fileSize: press.fileSize,
      status: "PUBLISHED",
      publishedAt: daysFromNow(-3),
    },
  });

  await db.mediaCoverage.createMany({
    data: [
      {
        title: "Placeholder: coverage of the solar lights project",
        sourceName: "Example News (placeholder)",
        coverageDate: daysFromNow(-60),
        url: "https://example.org/placeholder-coverage-1",
        status: "PUBLISHED",
        publishedAt: daysFromNow(-60),
      },
      {
        title: "Placeholder: coverage of the Hariyaru Halol plantation drive",
        sourceName: "Example Daily (placeholder)",
        coverageDate: daysFromNow(-400),
        url: "https://example.org/placeholder-coverage-2",
        status: "PUBLISHED",
        publishedAt: daysFromNow(-400),
      },
    ],
  });

  await db.video.create({
    data: {
      title: "Our work in the field (placeholder video)",
      description: "Placeholder: replace with the organisation's YouTube or Vimeo video ID.",
      videoDate: daysFromNow(-30),
      provider: "YOUTUBE",
      videoId: "aaaaaaaaaaa",
      thumbnailId: await asset(
        "/images/org/gallery/glimpse-08.png",
        "A school building painted in bright colours",
      ),
      status: "PUBLISHED",
      publishedAt: daysFromNow(-30),
    },
  });

  const docs = [
    { title: "Annual Report 2024-25 (placeholder)", year: 2025, category: "ANNUAL_REPORT" as const },
    { title: "Newsletter: Spring 2025 (placeholder)", year: 2025, category: "NEWSLETTER" as const },
    { title: "Child Protection Policy (placeholder)", year: 2024, category: "POLICY" as const },
    {
      title: "Audited Financial Statements 2023-24 (placeholder)",
      year: 2024,
      category: "FINANCIAL" as const,
    },
  ];
  for (const d of docs) {
    const f = await uploadPdf("documents", [
      d.title,
      "Sahyog Vikas Foundation",
      "Placeholder document. Replace with the real PDF.",
    ]);
    await db.document.create({
      data: {
        title: d.title,
        year: d.year,
        category: d.category,
        fileKey: f.fileKey,
        fileName: f.fileKey ? `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf` : null,
        fileSize: f.fileSize,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }

  const people = [
    ["LEADERSHIP", "Name to be confirmed", "Founder / President"],
    ["LEADERSHIP", "Name to be confirmed", "Secretary"],
    ["LEADERSHIP", "Name to be confirmed", "Treasurer"],
    ["ADVISOR", "Name to be confirmed", "Advisor, Education"],
    ["ADVISOR", "Name to be confirmed", "Advisor, Health"],
    ["STAFF", "Name to be confirmed", "Programme Coordinator"],
    ["STAFF", "Name to be confirmed", "Field Officer"],
  ] as const;
  for (const [i, [group, name, designation]] of people.entries()) {
    await db.person.create({
      data: {
        group,
        name,
        designation,
        bio: "Placeholder profile: awaiting details from the organisation.",
        displayOrder: i,
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
  }

  await db.milestone.createMany({
    data: [
      {
        year: 2011,
        title: "Sahyog Vikas Foundation established",
        description: "Founded to foster social upliftment and improve the quality of life in Gujarat.",
        status: "PUBLISHED",
        publishedAt: now,
      },
      {
        year: 2026,
        title: "Presence in five states (date to be confirmed)",
        description:
          "Gujarat, Bihar, Uttar Pradesh, Maharashtra and West Bengal; 50+ projects and 100+ villages.",
        status: "PUBLISHED",
        publishedAt: now,
      },
    ],
  });

  await db.location.createMany({
    data: [
      {
        state: "Gujarat",
        district: "Vadodara",
        description: "Head office (Vaghodia taluka)",
        displayOrder: 0,
      },
      {
        state: "Gujarat",
        district: "Panchmahal",
        description: "Halol: Hariyaru Halol plantation programme",
        displayOrder: 1,
      },
      { state: "Bihar", district: null, description: "Districts to be confirmed", displayOrder: 2 },
      { state: "Uttar Pradesh", district: null, description: "Districts to be confirmed", displayOrder: 3 },
      { state: "Maharashtra", district: null, description: "Districts to be confirmed", displayOrder: 4 },
      { state: "West Bengal", district: null, description: "Districts to be confirmed", displayOrder: 5 },
    ],
  });

  await db.jobPosting.createMany({
    data: [
      {
        title: "Programme Coordinator (sample posting)",
        slug: "programme-coordinator",
        location: "Vadodara, Gujarat",
        type: "FULL_TIME",
        description: json(doc(p("Placeholder job description. Replace with a real role before launch."))),
        closingDate: istEnd(new Date(now.getTime() + 30 * 86400000 + IST).toISOString().slice(0, 10)),
        status: "PUBLISHED",
        publishedAt: now,
      },
      {
        title: "Education Intern (sample posting)",
        slug: "education-intern",
        location: "Halol, Gujarat",
        type: "INTERNSHIP",
        description: json(doc(p("Placeholder internship description."))),
        closingDate: null,
        status: "PUBLISHED",
        publishedAt: now,
      },
      {
        title: "Field Officer (sample, closed)",
        slug: "field-officer-closed",
        location: "Vadodara, Gujarat",
        type: "CONTRACT",
        description: json(doc(p("This posting has closed and must not appear publicly."))),
        closingDate: daysFromNow(-2),
        status: "PUBLISHED",
        publishedAt: daysFromNow(-40),
      },
    ],
  });

  await db.event.createMany({
    data: [
      {
        title: "Water conservation workshop (sample event)",
        slug: "water-conservation-workshop",
        startsAt: daysFromNow(21),
        venue: "Venue to be confirmed, Vadodara",
        description: json(doc(p("Placeholder event description."))),
        registrationUrl: "https://example.org/register-placeholder",
        status: "PUBLISHED",
        publishedAt: now,
      },
      {
        title: "World Environment Day celebration (sample, past)",
        slug: "world-environment-day-celebration",
        startsAt: istStart("2026-06-05"),
        venue: "Halol, Gujarat",
        description: json(doc(p("Placeholder description of a past event."))),
        registrationUrl: null,
        status: "PUBLISHED",
        publishedAt: istStart("2026-05-20"),
      },
    ],
  });
}

async function main() {
  console.log("Seeding database (local development)...");
  await reset();
  const users = await seedUsers();
  const programmeIds = await seedProgrammes();
  await seedCampaigns(programmeIds);
  await seedPages();
  await seedHomepage();
  await seedNavigation();
  await seedMediaAndResources(programmeIds);
  console.log("Done. Dev logins (passwords are the SEED_* values in .env):");
  for (const u of users) console.log(`  ${u.role.padEnd(12)} ${u.email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
