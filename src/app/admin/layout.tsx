"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/60">
        <AppSidebar />

        <div className="flex-1 flex flex-col min-h-screen min-w-0">
          <main className="flex-1 p-4 lg:p-5">
            <div className="max-w-7xl mx-auto space-y-4">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
