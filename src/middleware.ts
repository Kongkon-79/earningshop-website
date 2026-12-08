import { NextResponse, type NextRequest } from "next/server";

const guestCatalogHeader = "x-earningshop-guest-catalog";

export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const pathname = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  requestHeaders.set(
    guestCatalogHeader,
    pathname === "/user-dashboard/products" ? "true" : "false",
  );

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/user-dashboard/:path*"],
};
