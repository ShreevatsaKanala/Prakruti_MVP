import { NextResponse, type NextRequest } from "next/server";

const MARKETPLACE_PATHS = ["/marketplace", "/my-marketplace"];

function isMarketplacePath(pathname: string): boolean {
  return MARKETPLACE_PATHS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isMarketplacePath(pathname)) {
    return NextResponse.next();
  }

  const role = request.cookies.get("prakruti_product_role")?.value;
  const dealerAuth = request.cookies.get("prakruti_dealer_demo_auth")?.value === "true";

  // Farmer, business buyer, and dealer may all use marketplace (browse / sell / procure).
  // Missing role cookie is the only bounce to role selection — not a missing route.
  if (role === "farmer" || role === "marketplace" || role === "dealer" || dealerAuth) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: [
    "/marketplace",
    "/marketplace/:path*",
    "/my-marketplace",
    "/my-marketplace/:path*",
  ],
};
