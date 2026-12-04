import {
  BookOpen,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export type AdminNavSection = {
  title?: string;
  items: AdminNavItem[];
};

export const adminNavSections: AdminNavSection[] = [
  {
    items: [
      {
        label: "Overview",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        description: "Platform metrics and recent activity",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        label: "Users",
        href: "/admin/users",
        icon: Users,
        description: "Accounts, roles and access status",
      },
      {
        label: "Problems",
        href: "/admin/problems",
        icon: BookOpen,
        description: "Coding challenges and test cases",
      },
    ],
  },
];

export const superAdminNavSections: AdminNavSection[] = [
  {
    items: [
      {
        label: "Overview",
        href: "/super-admin/dashboard",
        icon: LayoutDashboard,
        description: "Platform metrics and account management",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        label: "Users",
        href: "/super-admin/users",
        icon: Users,
        description: "Accounts, roles and access status",
      },
    ],
  },
];

export type AdminNavVariant = "admin" | "super-admin";

export function getNavSections(variant: AdminNavVariant) {
  return variant === "super-admin" ? superAdminNavSections : adminNavSections;
}

export const adminNavItems = adminNavSections.flatMap(
  (section) => section.items
);

export function isAdminNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getAdminPageLabel(
  pathname: string,
  sections: AdminNavSection[] = adminNavSections
) {
  const match = sections
    .flatMap((section) => section.items)
    .find((item) => isAdminNavActive(pathname, item.href));

  return match?.label ?? "Admin";
}
