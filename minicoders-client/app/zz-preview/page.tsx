import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AccountStatusCard } from "@/components/admin/dashboard/account-status-card";
import { Pagination } from "@/components/admin/dashboard/pagination";
import { ProblemManagement } from "@/components/admin/dashboard/problem-management";
import { QuickActionsCard } from "@/components/admin/dashboard/quick-actions-card";
import { StatCards } from "@/components/admin/dashboard/stat-cards";
import { UserStatusManagement } from "@/components/admin/dashboard/user-status-management";
import { AdminShell } from "@/components/admin/shell/admin-shell";
import { PageHeader } from "@/components/admin/ui/page-header";
import { RegistrationLineChart } from "@/components/charts/registration-line-chart";
import { RolePieChart } from "@/components/charts/role-pie-chart";
import type { AdminProblem, AdminStats, AdminUser } from "@/utils/types";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Admin preview" };

const stats: AdminStats = {
  totals: { users: 248, kids: 211, admins: 33, superAdmins: 4, problems: 54 },
  roles: [
    { label: "Kids", value: 211 },
    { label: "Admins", value: 33 },
    { label: "Super Admins", value: 4 },
  ],
  statuses: { active: 226, blocked: 9, deleted: 13 },
  registrations: [
    { label: "May", count: 12 },
    { label: "Jun", count: 20 },
    { label: "Jul", count: 17 },
    { label: "Aug", count: 31 },
    { label: "Sep", count: 26 },
    { label: "Oct", count: 40 },
  ],
};

const users: AdminUser[] = [
  {
    id: "1",
    name: "Aarav Mehta",
    email: "aarav.mehta@example.com",
    role: "KIDS",
    status: "ACTIVE",
    emailVerified: true,
    imageUrl: "",
    createdAt: "2026-09-18T10:20:00.000Z",
    updatedAt: "2026-09-18T10:20:00.000Z",
  },
  {
    id: "2",
    name: "Sofia Rahman",
    email: "sofia.rahman@example.com",
    role: "KIDS",
    status: "BLOCKED",
    emailVerified: true,
    imageUrl: "",
    createdAt: "2026-09-02T08:00:00.000Z",
    updatedAt: "2026-09-02T08:00:00.000Z",
  },
  {
    id: "3",
    name: "Nabil Hasan",
    email: "nabil.hasan@example.com",
    role: "ADMIN",
    status: "ACTIVE",
    emailVerified: true,
    imageUrl: "",
    createdAt: "2026-07-11T06:45:00.000Z",
    updatedAt: "2026-07-11T06:45:00.000Z",
  },
  {
    id: "4",
    name: "Liam Chen",
    email: "liam.chen@example.com",
    role: "KIDS",
    status: "ACTIVE",
    emailVerified: false,
    imageUrl: "",
    createdAt: "2026-10-01T14:30:00.000Z",
    updatedAt: "2026-10-01T14:30:00.000Z",
  },
  {
    id: "5",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    emailVerified: true,
    imageUrl: "",
    createdAt: "2026-05-30T09:15:00.000Z",
    updatedAt: "2026-05-30T09:15:00.000Z",
  },
];

const problems: AdminProblem[] = [
  {
    id: "1",
    number: 101,
    title: "Two Sum",
    slug: "two-sum",
    description: "Find two numbers that add up to a target.",
    difficulty: "EASY",
    topic: "Arrays",
    points: 100,
    timeLimit: 2,
    memoryLimit: 128000,
    isPublished: true,
    createdAt: "2026-08-02T10:00:00.000Z",
    updatedAt: "2026-08-02T10:00:00.000Z",
    author: { id: "a", name: "Nabil Hasan", email: "nabil.hasan@example.com" },
    _count: { submissions: 128, testCases: 6 },
  },
  {
    id: "2",
    number: 102,
    title: "Balanced Brackets",
    slug: "balanced-brackets",
    description: "Check whether a sequence of brackets is balanced.",
    difficulty: "MEDIUM",
    topic: "Stacks",
    points: 200,
    timeLimit: 2,
    memoryLimit: 128000,
    isPublished: true,
    createdAt: "2026-08-14T10:00:00.000Z",
    updatedAt: "2026-08-14T10:00:00.000Z",
    author: { id: "b", name: "Priya Nair", email: "priya.nair@example.com" },
    _count: { submissions: 64, testCases: 8 },
  },
  {
    id: "3",
    number: 103,
    title: "Shortest Path in a Maze",
    slug: "shortest-path-in-a-maze",
    description: "Find the shortest path between two cells in a grid.",
    difficulty: "HARD",
    topic: "Graphs",
    points: 400,
    timeLimit: 3,
    memoryLimit: 256000,
    isPublished: false,
    createdAt: "2026-09-21T10:00:00.000Z",
    updatedAt: "2026-09-21T10:00:00.000Z",
    author: { id: "a", name: "Nabil Hasan", email: "nabil.hasan@example.com" },
    _count: { submissions: 0, testCases: 12 },
  },
];

const profile = {
  name: "Priya Nair",
  email: "priya.nair@example.com",
  role: "SUPER_ADMIN",
};

// 🔴 CHANGED: Keep the page synchronous so it can render a Suspense boundary.
export default function AdminPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-6">Loading preview...</div>}>
      <AdminPreviewContent searchParams={searchParams} />
    </Suspense>
  );
}

// 🔴 CHANGED: Move searchParams access into a component inside Suspense.
async function AdminPreviewContent({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view = "dashboard" } = await searchParams;

  return (
    <AdminShell profile={profile}>
      {view === "dashboard" ? (
        <div className="space-y-6">
          <PageHeader
            eyebrow="Overview"
            title="Admin dashboard"
            description="A snapshot of accounts, activity and content across the platform."
          />

          <StatCards stats={stats} />

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RegistrationLineChart data={stats.registrations} />
            </div>
            <RolePieChart data={stats.roles} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <AccountStatusCard statuses={stats.statuses} />
            </div>
            <QuickActionsCard blocked={stats.statuses.blocked} />
          </div>
        </div>
      ) : view === "users" ? (
        <div className="space-y-6">
          <PageHeader
            eyebrow="Management"
            title="Users"
            description="Review accounts, verify roles and control access status."
            actions={
              <p className="text-xs text-muted-foreground">
                248 accounts in total
              </p>
            }
          />
          <UserStatusManagement users={users} total={248} />
          <Pagination
            meta={{ page: 2, limit: 5, total: 248, totalPages: 50 }}
            basePath="/admin/users"
            params={{}}
          />
        </div>
      ) : view === "problems" ? (
        <div className="space-y-6">
          <PageHeader
            eyebrow="Management"
            title="Problems"
            description="Review published and draft challenges, then add or edit them with their test cases."
            actions={
              <p className="text-xs text-muted-foreground">
                54 problems in total
              </p>
            }
          />
          <ProblemManagement problems={problems} total={54} />
          <Pagination
            meta={{ page: 1, limit: 10, total: 54, totalPages: 6 }}
            basePath="/admin/problems"
            params={{}}
          />
        </div>
      ) : (
        notFound()
      )}
    </AdminShell>
  );
}