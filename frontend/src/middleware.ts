import { NextResponse, type NextRequest } from "next/server";

const MARKETPLACE_PATHS = ["/marketplace", "/my-marketplace"];

function isMarketplacePath(pathname: string): boolean {
  return MARKETPLACE_PATHS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isMarketplacePath(pathname)) {
    return NextResponse.next();
  }

  const role = request.cookies.get("prakruti_product_role")?.value;
  const dealerAuth = request.cookies.get("prakruti_dealer_demo_auth")?.value === "true";

  if (role === "dealer" || dealerAuth) {
    return NextResponse.redirect(new URL("/dealer/dashboard", request.url));
  }

  if (role !== "farmer" && role !== "marketplace") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/marketplace",
    "/marketplace/:path*",
    "/my-marketplace",
    "/my-marketplace/:path*",
  ],
};
