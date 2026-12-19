import fs from "node:fs";

const rootLayout = fs.readFileSync("app/layout.tsx", "utf8");
const proxy = fs.readFileSync("proxy.ts", "utf8");
const archiveRoutes = [
  "app/articles/page/[page]/page.tsx",
  "app/ru/articles/page/[page]/page.tsx",
];

if (rootLayout.includes('from "next/headers"') || rootLayout.includes("from 'next/headers'")) {
  throw new Error("app/layout.tsx must stay request-independent so public pages remain static.");
}

for (const forbidden of ["x-site-pathname", "x-site-locale"]) {
  if (proxy.includes(forbidden)) {
    throw new Error(`proxy.ts must not restore ${forbidden}; public locale headers caused per-request rendering.`);
  }
}

if (!proxy.includes('matcher: ["/private/:path*"]')) {
  throw new Error("proxy.ts must remain scoped to private routes only.");
}

for (const routePath of archiveRoutes) {
  const route = fs.readFileSync(routePath, "utf8");
  if (!route.includes("export const generateStaticParams = archive.generateStaticParams")) {
    throw new Error(`${routePath} must pre-render every archive page with generateStaticParams.`);
  }
  if (!route.includes("export const dynamicParams = false")) {
    throw new Error(`${routePath} must reject ungenerated archive pages instead of rendering them on demand.`);
  }
}

console.log("Public rendering cost guard passed.");
