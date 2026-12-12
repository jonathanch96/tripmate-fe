import { describe, expect, it } from "vitest"

import { balanceColor, balanceLabel, entryDetail, entryTitle, matchesSign } from "@/features/finance/ledger-page"
import type { MoneyAmount } from "@/features/finance/display-currency"
import type { LedgerEntry } from "@/features/finance/types"
import { formatMoney } from "@/lib/money"

const names = new Map([["u1", "Ana"], ["u2", "Ben"]])
const categoryName = () => "Food & Drink"
// The page passes in whichever currency the reader is viewing; the unit tests pin it to PHP.
const php = (amount: MoneyAmount) => formatMoney(amount, "PHP")

function expenseEntry(overrides: Partial<LedgerEntry>): LedgerEntry {
  return { kind: "expense", date: "2026-08-01", description: "Group dinner", delta: "80", runningBalance: "80", ...overrides }
}

describe("balanceLabel / balanceColor", () => {
  it("reports owed for a clearly positive balance", () => {
    expect(balanceLabel("120", php)).toBe("Owed PHP 120.00")
    expect(balanceColor("120")).toBe("text-success")
  })

  it("reports owes for a clearly negative balance", () => {
    expect(balanceLabel("-45.5", php)).toBe("Owes PHP 45.50")
    expect(balanceColor("-45.5")).toBe("text-destructive")
  })

  it("reports settled up for a balance within rounding noise of zero", () => {
    expect(balanceLabel("0.1", php)).toBe("Settled up")
    expect(balanceColor("-0.2")).toBe("text-muted-foreground")
  })
})

describe("entryTitle", () => {
  it("uses the expense description for expense rows", () => {
    expect(entryTitle(expenseEntry({}), names)).toBe("Group dinner")
  })

  it("labels a sent settlement as 'Settlement to' the counterparty", () => {
    const entry: LedgerEntry = { kind: "settlement", date: "2026-08-02", description: "Settlement", delta: "50", runningBalance: "50", counterpartyUserId: "u2" }
    expect(entryTitle(entry, names)).toBe("Settlement to Ben")
  })

  it("labels a received settlement as 'Settlement from' the counterparty", () => {
    const entry: LedgerEntry = { kind: "settlement", date: "2026-08-02", description: "Settlement", delta: "-50", runningBalance: "-50", counterpartyUserId: "u1" }
    expect(entryTitle(entry, names)).toBe("Settlement from Ana")
  })
})

describe("entryDetail", () => {
  it("shows paid and share when the member both paid and owed a share", () => {
    const entry = expenseEntry({ paid: "120", share: "40", delta: "80" })
    expect(entryDetail(entry, php, categoryName, false, "")).toBe("Food & Drink · Paid PHP 120.00 · share PHP 40.00")
  })

  it("shows 'Paid this expense' when the member paid but has no share", () => {
    const entry = expenseEntry({ paid: "120", share: "0", delta: "120" })
    expect(entryDetail(entry, php, categoryName, false, "")).toBe("Food & Drink · Paid this expense")
  })

  it("shows 'Your share' when the member didn't pay", () => {
    const entry = expenseEntry({ paid: "0", share: "40", delta: "-40" })
    expect(entryDetail(entry, php, categoryName, false, "")).toBe("Food & Drink · Your share")
  })

  it("names who paid when the member owes their share", () => {
    const entry = expenseEntry({ paid: "0", share: "40", delta: "-40", payerUserIds: ["u2"] })
    expect(entryDetail(entry, php, categoryName, false, "", names)).toBe("Food & Drink · Your share, paid by Ben")
  })

  it("names every other payer when the member only covered part of their share", () => {
    const entry = expenseEntry({ paid: "10", share: "40", delta: "-30", payerUserIds: ["u2", "u1"] })
    expect(entryDetail(entry, php, categoryName, false, "", names)).toBe("Food & Drink · Paid PHP 10.00 · share PHP 40.00, paid by Ben, Ana")
  })

  it("leaves the payer out when the member came out ahead", () => {
    const entry = expenseEntry({ paid: "120", share: "40", delta: "80", payerUserIds: ["u2"] })
    expect(entryDetail(entry, php, categoryName, false, "", names)).toBe("Food & Drink · Paid PHP 120.00 · share PHP 40.00")
  })

  it("describes the counterparty's share when filtering and delta is positive", () => {
    const entry = expenseEntry({ delta: "40" })
    expect(entryDetail(entry, php, categoryName, true, "Ben")).toBe("Food & Drink · Ben's share of this expense")
  })

  it("describes the member's own share paid by the counterparty when filtering and delta is negative", () => {
    const entry = expenseEntry({ delta: "-40" })
    expect(entryDetail(entry, php, categoryName, true, "Ben")).toBe("Food & Drink · Your share, paid by Ben")
  })

  it("shows 'You paid' / 'You received' for settlement rows regardless of filtering", () => {
    const sent: LedgerEntry = { kind: "settlement", date: "2026-08-02", description: "Settlement", delta: "50", runningBalance: "50" }
    const received: LedgerEntry = { kind: "settlement", date: "2026-08-02", description: "Settlement", delta: "-50", runningBalance: "-50" }
    expect(entryDetail(sent, php, categoryName, false, "")).toBe("You paid")
    expect(entryDetail(received, php, categoryName, true, "Ben")).toBe("You received")
  })
})

describe("matchesSign", () => {
  const positive = expenseEntry({ delta: "80" })
  const negative = expenseEntry({ delta: "-40" })

  it("passes everything for 'all'", () => {
    expect(matchesSign(positive, "all")).toBe(true)
    expect(matchesSign(negative, "all")).toBe(true)
  })

  it("keeps only credits (owed to you) for 'positive'", () => {
    expect(matchesSign(positive, "positive")).toBe(true)
    expect(matchesSign(negative, "positive")).toBe(false)
  })

  it("keeps only debits (you owe) for 'negative'", () => {
    expect(matchesSign(positive, "negative")).toBe(false)
    expect(matchesSign(negative, "negative")).toBe(true)
  })
})
