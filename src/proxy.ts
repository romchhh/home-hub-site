import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminDbEnabled } from "@/lib/adminDbEnabled";
import { getRedirectRules, isPublishedProductSlug } from "@/lib/admin/queries";
import { defaultLocale, isLocale } from "@/lib/i18n";
import { resolveRedirect } from "@/lib/redirects";
import { getSiteUrl } from "@/lib/site";

function isAdminAuthed(request: NextRequest): boolean {
  const authCookie = request.cookies.get("admin_auth");
  if (!authCookie) return false;
  try {
    const decoded = Buffer.from(authCookie.value, "base64").toString();
    const [user, password] = decoded.split(":");
    return (
      user === process.env.ADMIN_USER && password === process.env.ADMIN_PASS
    );
  } catch {
    return false;
  }
}

/** 301s that need the database: rules from /admin/redirects and old ?model=<slug> links. */
function permanentRedirect(request: NextRequest): NextResponse | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const { pathname, searchParams } = request.nextUrl;
  try {
    const target = resolveRedirect(getRedirectRules(), pathname, searchParams);
    if (target) return NextResponse.redirect(target, 301);

    const slug = searchParams.get("model");
    const catalog = pathname.match(/^\/(sv|en)\/catalog\/?$/);
    if (slug && catalog && isPublishedProductSlug(slug)) {
      const url = new URL(`/${catalog[1]}/catalog/${slug}`, getSiteUrl());
      for (const [key, value] of searchParams) {
        if (key !== "model") url.searchParams.append(key, value);
      }
      return NextResponse.redirect(url, 301);
    }
  } catch {
    // A redirect lookup must never take the site down.
  }
  return null;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminDbOn = isAdminDbEnabled();

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/auth")
  ) {
    if (!adminDbOn) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Admin panel is temporarily disabled" },
          { status: 503 },
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = `/${defaultLocale}`;
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith("/admin")) {
    const authed = isAdminAuthed(request);
    if (pathname === "/admin/login") {
      if (authed) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }
    if (!authed) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname.startsWith("/sitemaps/") ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt" ||
    pathname === "/manifest.webmanifest" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  if (adminDbOn) {
    const redirect = permanentRedirect(request);
    if (redirect) return redirect;
  }

  const segment = pathname.split("/")[1];
  if (segment === "uk") {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/uk/, "/sv");
    return NextResponse.redirect(url);
  }
  if (isLocale(segment)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-hh-locale", segment);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip upload API so large multipart bodies are not buffered/truncated by middleware.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/admin/uploads|uploads/).*)",
  ],
};
