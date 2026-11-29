# Database schema summary (Prisma, PostgreSQL)

Source: `prisma/schema.prisma`. Every public content model has `status` (DRAFT, SCHEDULED, PUBLISHED, ARCHIVED),
`publishedAt`, `createdAt`, `updatedAt`, and a unique `slug` where it has its own URL. Indexes on slug (unique),
`[status, publishedAt]`, and model-specific lookups.

## Relations

| From                                                                 | Relation                       | To              | Notes                                                                       |
| -------------------------------------------------------------------- | ------------------------------ | --------------- | --------------------------------------------------------------------------- |
| Programme                                                            | parent 1 → many sub-programmes | Programme       | FR-022 (self-relation `parentId`)                                           |
| Programme                                                            | 1 → many                       | Statistic       | FR-023; the same Statistic can also show on the homepage (`showOnHomepage`) |
| Programme                                                            | 1 → many                       | Campaign, Story | campaign "linked programme"; story category link for related stories        |
| BlogPost                                                             | many ↔ many                    | Tag             | FR-041                                                                      |
| Page, Programme, Campaign, Story, BlogPost                           | image / OG image →             | Asset           | alt text required before publishing (FR-104)                                |
| Video, Person, Partner, Accreditation, Event, HeroSlide, GalleryItem | image →                        | Asset           |                                                                             |
| JobPosting                                                           | 1 → many                       | FormSubmission  | job applications                                                            |
| NavigationItem                                                       | parent 1 → many children       | NavigationItem  | one nesting level (FR-108); optional link to Page                           |
| User                                                                 | 1 → many                       | AuditLog, Asset | audit trail survives user deletion (`userEmail` kept)                       |

## Standalone models

SlugRedirect (301 on slug change), RateLimitHit (login and form rate limits), SiteSetting (key/value),
HomepageSection (order and visibility), SocialLink, SdgGoal, GovernmentScheme, Location, MediaCoverage,
PressRelease, Document, Milestone, Subscriber, FormSubmission.

## Enums

Role (SUPER_ADMIN, EDITOR, FUNDRAISING, FINANCE, VIEWER), ContentStatus, PersonGroup, DocumentCategory,
VideoProvider, JobType, FormType, SubmissionStatus, SubscriberStatus, NavLocation, AuditAction.
