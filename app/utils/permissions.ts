// Helper sederhana untuk memeriksa role yang didukung oleh Directus.
export type PostStatus = "draft" | "in_review" | "published";

export function isWriter(role: string) {
  return role === "writer";
}

export function isEditor(role: string) {
  return role === "editor";
}

export function isAdmin(role: string) {
  return role === "admin";
}

export function allowedStatusesForRole(role: string): PostStatus[] {
  if (isAdmin(role)) return ["draft", "in_review", "published"];
  if (isEditor(role)) return ["draft", "in_review"];
  return ["draft"];
}

export function resolveStatusForRole(role: string, desired?: string): PostStatus {
  const allowed = allowedStatusesForRole(role);
  if (desired && (allowed as string[]).includes(desired)) {
    return desired as PostStatus;
  }
  return allowed[0];
}
