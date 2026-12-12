import { describe, expect, it } from "vitest"

import { settlementAddedBy } from "@/features/finance/settlements-page"
import type { Settlement } from "@/features/finance/types"

const row = (overrides: Partial<Settlement> = {}): Settlement => ({
  id: "s1", fromUserId: "u1", toUserId: "u2", amount: "100", currency: "PHP", method: "cash", status: "approved",
  date: "2026-12-01", canEdit: false, canDelete: false, version: 1, ...overrides,
})
const names = new Map([["u1", "Ana"], ["u2", "Ben"], ["u3", "Cara"]])

describe("settlementAddedBy", () => {
  it("names whoever recorded it, even when they aren't a party", () => expect(settlementAddedBy(row({ createdByUserId: "u3" }), names)).toBe("Added by Cara"))
  it("is empty when the creator isn't known", () => expect(settlementAddedBy(row(), names)).toBe(""))
})
