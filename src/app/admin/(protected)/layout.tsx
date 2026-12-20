import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { db } from "@/db/db";
import { user } from "@/db/schema/auth-schema";
import { auth } from "@/lib/auth/auth";

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50/60" />}>
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  );
}

async function ProtectedAdminContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/admin/login");

  const [currentUser] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  if (currentUser?.role !== "admin") redirect("/admin/login");

  return (
    <AdminShell adminUser={{ name: session.user.name, email: session.user.email }}>
      {children}
    </AdminShell>
  );
}
