export type PublicUser = { id: string; name: string; email: string; avatarUrl?: string | null }
export type Transfer = { fromUserId: string; toUserId: string; amount: string; currency: string; bankName?: string | null; bankAccountNumber?: string | null; bankAccountHolder?: string | null }
export type ParticipantBalance = { userId: string; user: PublicUser; totalPaid: string; totalOwed: string; netBalance: string }
export type BalanceResult = {
  baseCurrency: string
  balances: ParticipantBalance[]
  debts: Transfer[]
  summary: { totalExpenses: string; totalSettled: string; expenseCount: number; settlementCount: number; pendingExpenseCount: number; pendingSettlementCount: number; unsettledTotal: string }
  ratesUsed: { from: string; to: string; rate: string; isFinal: boolean }[]
}
export type Settlement = { id: string; fromUserId: string; toUserId: string; amount: string; currency: string; method: "cash" | "bank_transfer"; status: "pending" | "approved" | "rejected"; date: string; note?: string | null; fromUser?: PublicUser | null; toUser?: PublicUser | null; createdByUserId?: string | null; canEdit: boolean; canDelete: boolean; version: number }
export type Rate = { id: string; from: string; to: string; rate: string; isFinal: boolean; source: string }
export type FinalPlan = { baseCurrency: string; transfers: Transfer[] }
export type LedgerEntry = {
  kind: "expense" | "settlement"
  date: string
  expenseId?: string | null
  settlementId?: string | null
  description: string
  categoryId?: string | null
  // Paid/share are only present for expense rows when not filtered against a specific member.
  paid?: string | null
  share?: string | null
  counterpartyUserId?: string | null
  // The expense's other payers (never the member), only present for expense rows when not filtered.
  payerUserIds?: string[] | null
  delta: string
  runningBalance: string
}
export type Ledger = {
  baseCurrency: string
  memberUserId: string
  againstUserId?: string | null
  entries: LedgerEntry[]
  netBalance: string
}
