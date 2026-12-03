// One color per expense category, for the Wallet charts (proposal M9 F9.1). Same order as EXPENSE_CATEGORIES.
import type { ExpenseCategory } from '../data/tripSchema'

export const EXPENSE_COLORS: Readonly<Record<ExpenseCategory, string>> = {
  food: '#e8590c',
  transport: '#1c7ed6',
  shopping: '#f08c00',
  tickets: '#2b8a3e',
  lodging: '#7048e8',
  other: '#868e96',
}
