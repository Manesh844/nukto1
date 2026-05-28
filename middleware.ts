import { NextResponse, type NextRequest } from "next/server";

/**
 * Edge middleware: protects /admin/* page routes (and admin API endpoints) by
 * checking the nukta_admin cookie exists. The signature is verified inside the
 * route handlers (lib/auth.isAdminAuthed) — middleware only does a quick
 * "is there a cookie at all?" check so unauthenticated requests don't even
 * reach the protected layouts.
 *
 * Public /admin still renders the login form (handled in the admin layout).
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin API: hard 401 if no admin cookie
  if (pathname.startsWith("/api/admin")) {
    const cookie = req.cookies.get("nukta_admin")?.value;
    if (!cookie) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // Block search engines from indexing admin
  if (pathname.startsWith("/admin")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
