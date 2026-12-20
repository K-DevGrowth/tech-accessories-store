"use client";

import type { ReactNode } from "react";
import { Navbar, type NavbarProps } from "./navbar";
import { StorefrontFooter } from "./storefront-footer";

interface StorefrontShellProps {
  activePage: NavbarProps["activePage"];
  cartCount: number;
  onOpenCart?: () => void;
  children: ReactNode;
}

export function StorefrontShell({
  activePage,
  cartCount,
  onOpenCart,
  children,
}: StorefrontShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar
        activePage={activePage}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
      />
      {children}
      <StorefrontFooter />
    </div>
  );
}
