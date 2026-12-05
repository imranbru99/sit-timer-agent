export const PERMISSIONS = [
  {
    key: "sits.read.own",
    name: "Read own sits",
    description: "View the signed-in person's planned minutes, minutes sat, worry marks, notes, and filed sentences.",
  },
  {
    key: "sits.write.own",
    name: "Edit own sits",
    description: "Add, update, and remove the signed-in person's sits.",
  },
  {
    key: "sits.read.all",
    name: "Read every sit",
    description: "View sits and filed sentences for every person on this install.",
  },
  {
    key: "sits.write.all",
    name: "Edit every sit",
    description: "Add, update, and remove sits for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and role assignment.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its sits. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the SIT_CHANGE queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due SIT_CHANGE jobs and enqueue a sit.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the sitEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.sits",
    name: "Export every sit",
    description: "Download a CSV of every person's minutes and worry scores.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["sits.read.own", "sits.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
