import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50/60" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
