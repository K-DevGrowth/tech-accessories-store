"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export function AdminShell({
  children,
  adminUser,
}: {
  children: React.ReactNode;
  adminUser: { name: string; email: string };
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/60">
        <AppSidebar adminUser={adminUser} />

        <div className="flex-1 flex flex-col min-h-screen min-w-0">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:hidden">
            <SidebarTrigger className="-ml-1" />
            <div className="size-7 rounded-lg bg-brand-navy text-brand-accent flex items-center justify-center shrink-0 font-bold text-[11px]">
              TG
            </div>
            <span className="text-sm font-bold text-slate-950">TechGear Admin</span>
          </header>
          <main className="flex-1 p-3 sm:p-4 lg:p-5">
            <div className="max-w-7xl mx-auto space-y-4">{children}</div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
