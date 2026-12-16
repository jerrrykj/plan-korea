// One color per expense category, for the Wallet charts (proposal M9 F9.1). Same order as EXPENSE_CATEGORIES.
import type { ExpenseCategory } from '../data/tripSchema'

export const EXPENSE_COLORS: Readonly<Record<ExpenseCategory, string>> = {
  food: '#e0365a',
  transport: '#2d5be3',
  shopping: '#e5a100',
  tickets: '#0b8f79',
  lodging: '#151826',
  other: '#8f95b0',
}
