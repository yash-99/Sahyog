import { getSetting } from "@/lib/data/site";
import { organization as fallback, type Organization } from "@/content/organization";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { saveSettings } from "./actions";

export const metadata = { title: "Organisation settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  const user = await requirePermission("read", "site");
  const editable = can(user, "update", "site");
  const sp = await searchParams;
  const org = { ...fallback, ...(await getSetting<Organization>("organization", fallback)) };
  const wa = await getSetting("whatsapp", org.whatsapp);
  const field = "mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-primary-900">Organisation settings</h1>
      <p className="text-sm text-muted">
        Shown in the header, footer, contact page and structured data. Change them here once.
      </p>
      {sp.ok && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          Settings saved.
        </p>
      )}
      {typeof sp.error === "string" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {sp.error === "permission" ? "You do not have permission." : sp.error}
        </p>
      )}
      <form
        action={saveSettings}
        className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
      >
        <fieldset disabled={!editable} className="space-y-5">
          <label className="block text-sm font-medium">
            Organisation name
            <input name="name" defaultValue={org.name} required className={field} />
          </label>
          <label className="block text-sm font-medium">
            Tagline
            <input name="tagline" defaultValue={org.tagline} className={field} />
          </label>
          <label className="block text-sm font-medium">
            About (footer text)
            <textarea name="about" defaultValue={org.about} rows={4} className={field} />
          </label>
          <label className="block text-sm font-medium">
            Office address (one line per row)
            <textarea
              name="addressLines"
              defaultValue={org.address.lines.join("\n")}
              rows={4}
              className={field}
            />
          </label>
          <label className="block text-sm font-medium">
            PIN code
            <input
              name="postalCode"
              defaultValue={org.address.postalCode ?? ""}
              inputMode="numeric"
              className={field}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Phone (as displayed)
              <input name="phoneDisplay" defaultValue={org.phone.display} className={field} />
            </label>
            <label className="block text-sm font-medium">
              Phone (for calling)
              <input name="phoneTel" defaultValue={org.phone.tel} className={field} />
            </label>
          </div>
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" defaultValue={org.email} className={field} />
          </label>
          <label className="block text-sm font-medium">
            States of presence (comma-separated)
            <input name="presence" defaultValue={org.presence.join(", ")} className={field} />
          </label>
          <fieldset className="rounded-lg border border-gray-200 p-4">
            <legend className="px-1 text-sm font-medium">Floating WhatsApp button (FR-006)</legend>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="whatsappEnabled" defaultChecked={wa.enabled} /> Show the WhatsApp
              button on the website
            </label>
            <label className="mt-3 block text-sm font-medium">
              WhatsApp number (with country code, digits only)
              <input name="whatsappNumber" defaultValue={wa.number} inputMode="numeric" className={field} />
            </label>
          </fieldset>
          {editable && (
            <button
              type="submit"
              className="rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
            >
              Save settings
            </button>
          )}
        </fieldset>
      </form>
    </div>
  );
}
