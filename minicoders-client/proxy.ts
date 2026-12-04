import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/games", "/problems", "/contest", "/asta"];

const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

const hasUnexpiredToken = (token: string | undefined) => {
  if (!token) return false;

  try {
    const payload = token.split(".")[1];
    if (!payload) return false;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized)) as { exp?: number };
    const expiresAt = Number(decoded.exp);

    return Number.isFinite(expiresAt) && expiresAt * 1000 > Date.now();
  } catch {
    return false;
  }
};

const hasValidSession = async (token: string) => {
  if (!hasUnexpiredToken(token)) return false;

  const apiUrl =
    process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) return true;

  try {
    const response = await fetch(`${apiUrl}/api/v1/auth/me`, {
      headers: { Cookie: `accessToken=${token}` },
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
};

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get("accessToken")?.value;

  if (token && (await hasValidSession(token))) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);

  const response = NextResponse.redirect(loginUrl);

  if (token) {
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
  }

  return response;
}

export const config = {
  matcher: [
    "/games/:path*",
    "/problems/:path*",
    "/contest/:path*",
    "/asta/:path*",
  ],
};
