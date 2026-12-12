import type { JWT } from "next-auth/jwt"
import { describe, expect, it } from "vitest"

import { isUsableSession, signedInDestination } from "@/proxy"

const token = (overrides: Partial<JWT> = {}): JWT => ({
  accessToken: "a", refreshToken: "r",
  accessTokenExpiresAt: "2026-01-01T00:00:00Z", refreshTokenExpiresAt: "2026-02-01T00:00:00Z",
  ...overrides,
})
const now = Date.parse("2026-01-15T00:00:00Z")

describe("isUsableSession", () => {
  it("accepts a token whose refresh token is still valid", () => expect(isUsableSession(token(), now)).toBe(true))
  it("rejects no token", () => expect(isUsableSession(null, now)).toBe(false))
  it("rejects a token that failed to refresh", () => expect(isUsableSession(token({ error: "RefreshFailed" }), now)).toBe(false))
  it("rejects an expired refresh token", () => expect(isUsableSession(token(), Date.parse("2026-03-01T00:00:00Z"))).toBe(false))
})

describe("signedInDestination", () => {
  it("defaults to the trip list", () => expect(signedInDestination(null)).toBe("/trips"))
  it("keeps a same-origin next path", () => expect(signedInDestination("/trip/ABC123/ledger")).toBe("/trip/ABC123/ledger"))
  it("ignores protocol-relative and absolute URLs", () => {
    expect(signedInDestination("//evil.example")).toBe("/trips")
    expect(signedInDestination("https://evil.example")).toBe("/trips")
  })
})
