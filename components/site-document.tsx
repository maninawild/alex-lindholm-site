"use client";

import { usePathname } from "next/navigation";

// Article URLs predate /ru. Only ship exceptions to the -ru naming convention.
// The same pathname is available during prerender and on client navigation.
export function SiteDocument({ children, className, exceptions }: {
  children: React.ReactNode;
  className: string;
  exceptions: string[];
}) {
  const path = usePathname();
  const article = /^\/articles\/([^/]+)$/.exec(path);
  const russian = article
    ? article[1].endsWith("-ru") !== exceptions.includes(article[1])
    : /^\/ru(\/|$)/.test(path);
  return (
    <html lang={russian ? "ru" : "en"} className={className}>
      <body>{children}</body>
    </html>
  );
}
