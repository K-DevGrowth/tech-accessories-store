import { Suspense } from "react";
import AuthPageView from "@/features/auth/components/auth-page-view";

export default function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <AuthPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthPageContent({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const { redirectTo } = await searchParams;
  const safeRedirectTo = redirectTo === "/checkout" ? redirectTo : "/";

  return <AuthPageView redirectTo={safeRedirectTo} />;
}
