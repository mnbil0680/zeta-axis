"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/api/types";
import { Navbar } from "./navbar/Navbar";
import { SiteFooter } from "./SiteFooter";

const CHROMELESS_PREFIXES = ["/dashboard", "/login", "/request-account"];

export function isChromelessRoute(pathname: string): boolean {
  return CHROMELESS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function AppChrome({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (isChromelessRoute(pathname)) return <>{children}</>;

  return (
    <>
      <Navbar />
      {children}
      <SiteFooter settings={settings} />
    </>
  );
}
