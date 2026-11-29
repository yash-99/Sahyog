# Admin guide (for editors and staff)

The admin panel is at **/admin** (locally http://localhost:3000/admin). Sign in with the email and password a Super Admin
gave you. After 5 wrong passwords, sign-in is blocked for 15 minutes.

> Screenshot placeholders are marked like this: _[Screenshot: …]_. Replace them with real screenshots during UAT.

## Roles: who can do what

| Role        | Can do                                                                                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Super Admin | Everything, including users and permanent delete                                                                                                                  |
| Editor      | Create, edit, publish, schedule and archive all website content (including campaigns); manage navigation, homepage and settings; read and update form submissions |
| Fundraising | Manage campaigns; read and update form submissions; see newsletter subscribers; read other content                                                                |
| Finance     | Read-only: content, documents and reports, statistics, audit log                                                                                                  |
| Viewer      | Read-only: content                                                                                                                                                |

## The editor screen

_[Screenshot: the edit form with Save draft / Publish / Schedule]_

Every content type uses the same editor:

- **Title and slug.** The slug (the end of the web address) is filled in from the title. You can edit it. If you change the slug of
  something already published, the old address automatically redirects to the new one.
- **Rich text.** Use the toolbar for headings (H2, H3), bold, italic, lists, links and images. Paste plain text where possible.
- **Images.** Choose **Choose or upload**, then pick an image from the library or upload a JPG, PNG or WebP (up to 5 MB). Images are
  resized and converted automatically. **Every image needs alt text** (a short description for people who cannot see it).
  Publishing is blocked until all images have alt text.
- **Search and sharing (SEO).** Meta title (up to 60 characters), meta description (up to 160), and a sharing image. Counters show
  the length.

## Draft, preview, publish, schedule, archive

| Action                 | What happens                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Save draft**         | Saved but not visible on the website                                                                          |
| **Preview**            | Opens the page as it will look. The link works for 24 hours and only for signed-in staff                      |
| **Publish**            | Goes live immediately                                                                                         |
| **Update**             | Saves changes to something already live                                                                       |
| **Schedule**           | Choose a date and time (India Standard Time) and press Schedule. It goes live automatically at that time      |
| **Unpublish**          | Takes it off the website and makes it a draft again                                                           |
| **Archive**            | Hides it from the website and the default list (Remove section). Restore it by opening it and saving it again |
| **Delete permanently** | Super Admin only. Type `DELETE` to confirm. This cannot be undone                                             |

**Bulk actions:** in any list, tick several rows, then choose Publish, Unpublish or Archive. You will be asked to confirm.

Each item's **Change history** (on the right of the editor) shows who changed what and when. The full audit log is under
System → Audit log (Super Admin, Editor, Finance).

## Content types

| Section                   | Notes                                                                                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages                     | About, Child Rights, Civic-Driven Change, Privacy Policy, Terms. Legal pages show "Last updated" automatically                                                                     |
| Programmes                | The 7 thrust areas. Set **Parent programme** to make something an initiative (sub-programme) shown on its parent page                                                              |
| Campaigns                 | Start and end dates are whole days in IST. A campaign shows only between those dates, then moves to the Campaign archive. **At most 2** campaigns can be featured on the homepage  |
| Stories of Change, Blog   | Category, author, featured image. Blog posts also have tags and an automatic reading time. Link a story to a programme to show it under "Stories of change" on that programme page |
| Events                    | Date and time in IST, venue, registration link (opens in a new tab)                                                                                                                |
| Careers                   | Postings disappear automatically after the closing date                                                                                                                            |
| Press releases, Documents | Attach a PDF (up to 5 MB). The file can only be downloaded while the item is published                                                                                             |
| Films & videos            | Paste the YouTube or Vimeo video ID (not the whole page). Videos load only when a visitor presses play                                                                             |
| People                    | Leadership, Advisors, Our People. **Display order**: lower numbers appear first                                                                                                    |
| Homepage                  | Hero slides, Impact statistics, SDG goals, Government schemes, plus **Section order** to reorder or hide homepage sections                                                         |
| Site                      | **Navigation & footer** (add, rename, reorder, nest one level), **Social links**, **Organisation settings** (address, phone, email, WhatsApp button)                               |

## Updating impact figures (annual report cycle)

1. Go to **Homepage → Impact statistics**.
2. Open each figure (for example "Villages impacted") and change **Value** (and **Suffix**, for example `+`).
3. Save. The "Figures updated on" date updates automatically, and the same number changes on the homepage and on any programme
   page linked to that statistic.

## Form submissions (personal data)

_[Screenshot: submissions list with filters]_

- **Engagement → Form submissions**: filter by form and status, open a submission, set status (New → In review → Closed) and
  add an internal note.
- Resume download links work for **5 minutes** only. Do not forward resumes or copy personal data outside the admin panel.
- Each form also emails the team inbox. The subject contains only the form type and a reference number.
- **Data deletion requests** must be handled within 2 working days (BRD 10.6). See the open item in `docs/SECURITY_REVIEW.md`
  (M6): deletion currently needs a developer.

## Newsletter

Subscribers must confirm by email before they receive anything (double opt-in). **Engagement → Newsletter subscribers** shows
who is Pending, Confirmed or Unsubscribed. Only Confirmed subscribers will ever be emailed.

## Media library

**Media & resources → Media library**: upload images, and use **Show images missing alt text** to fix alt text in one place.
