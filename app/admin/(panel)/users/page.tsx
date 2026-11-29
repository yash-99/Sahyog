import { db } from "@/lib/db";
import { ROLES, roleLabels } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { PASSWORD_MIN_LENGTH } from "@/lib/password";
import { createUser, updateUser } from "./actions";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  await requirePermission("read", "user");
  const sp = await searchParams;
  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      lastLoginAt: true,
      twoFactorEnabled: true,
    },
  });
  const field = "mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900">Users</h1>
      {sp.ok && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          User {String(sp.ok)}.
        </p>
      )}
      {typeof sp.error === "string" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {sp.error === "permission" ? "You do not have permission." : sp.error}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-muted">
            <tr>
              <th scope="col" className="px-4 py-3">
                User
              </th>
              <th scope="col" className="px-4 py-3">
                Last login
              </th>
              <th scope="col" className="px-4 py-3">
                2FA
              </th>
              <th scope="col" className="px-4 py-3">
                Role and access
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-muted">
                  {u.lastLoginAt
                    ? formatDate(u.lastLoginAt, { hour: "2-digit", minute: "2-digit" })
                    : "Never"}
                </td>
                <td className="px-4 py-3 text-muted">{u.twoFactorEnabled ? "On" : "Not set up"}</td>
                <td className="px-4 py-3">
                  <form action={updateUser.bind(null, u.id)} className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor={`role-${u.id}`}>
                      Role for {u.email}
                    </label>
                    <select
                      id={`role-${u.id}`}
                      name="role"
                      defaultValue={u.role}
                      className="rounded border border-gray-300 px-2 py-1"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {roleLabels[r]}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1">
                      <input type="checkbox" name="active" defaultChecked={u.active} /> Active
                    </label>
                    <button
                      type="submit"
                      className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
                    >
                      Save<span className="sr-only"> {u.email}</span>
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section
        aria-labelledby="new-user"
        className="max-w-xl rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
      >
        <h2 id="new-user" className="text-lg font-semibold text-primary-900">
          Add a user
        </h2>
        <form action={createUser} className="mt-4 space-y-4">
          <label className="block text-sm font-medium">
            Name
            <input name="name" required className={field} />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" required className={field} />
          </label>
          <label className="block text-sm font-medium">
            Role
            <select name="role" defaultValue="VIEWER" className={field}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabels[r]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Temporary password (min {PASSWORD_MIN_LENGTH} characters)
            <input
              name="password"
              type="password"
              minLength={PASSWORD_MIN_LENGTH}
              autoComplete="new-password"
              required
              className={field}
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-primary-700 px-5 py-2 text-sm font-semibold text-white"
          >
            Create user
          </button>
        </form>
      </section>
    </div>
  );
}
