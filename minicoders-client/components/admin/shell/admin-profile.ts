import type { UserRole } from "@/utils/types";

export type AdminProfile = {
  name: string;
  email: string;
  role: UserRole | string;
  imageUrl?: string;
};

export function initialsFromName(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);

  if (parts.length === 0) return "MC";

  return (parts[0][0] + (parts.length > 1 ? parts[1][0] : "")).toUpperCase();
}

export function roleLabel(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
