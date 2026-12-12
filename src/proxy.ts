import { getToken, type JWT } from "next-auth/jwt"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

const GUEST_ONLY = ["/login", "/register"]

// A session cookie can outlive the session itself: a failed refresh/Google sign-in leaves an
// `error` on the token, and an expired refresh token can no longer be rotated. Those users must
// still be able to reach /login, so only a token that can actually be used counts as signed in.
export function isUsableSession(token: JWT | null, now = Date.now()) {
  if (!token || token.error) return false
  const refreshExpiresAt = new Date(token.refreshTokenExpiresAt).getTime()
  return !Number.isFinite(refreshExpiresAt) || now < refreshExpiresAt
}

// Mirrors the login page: only same-origin paths are honoured, anything else lands on the trip list.
export function signedInDestination(next: string | null) {
  return next?.startsWith("/") && !next.startsWith("//") ? next : "/trips"
}

export async function proxy(request: NextRequest) {
  const session = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  const { pathname } = request.nextUrl

  if (GUEST_ONLY.includes(pathname)) {
    if (!isUsableSession(session)) return NextResponse.next()
    return NextResponse.redirect(new URL(signedInDestination(request.nextUrl.searchParams.get("next")), request.url))
  }

  if (session) return NextResponse.next()
  const login = new URL("/login", request.url)
  login.searchParams.set("next", `${pathname}${request.nextUrl.search}`)
  return NextResponse.redirect(login)
}

export const config = { matcher: ["/login", "/register", "/trips/:path*", "/trip/:path*", "/analytics/:path*", "/account/:path*", "/oauth/consent"] }
