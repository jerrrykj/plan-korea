// Expense sync screens: a member sends a code, the treasurer's phone merges it (twice = no duplicates).
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { encodeExpenses } from '../../src/data/expenseSync'
import type { Expense, Trip } from '../../src/data/tripSchema'
import ReceiveExpensesPage from '../../src/features/wallet/ReceiveExpensesPage'
import i18n from '../../src/i18n'
import { useTripStore } from '../../src/store/tripStore'

const treasurerTrip: Trip = {
  id: 'trip-1', name: 'Seoul', city: 'Seoul', startDate: '2026-12-02', endDate: '2026-12-05',
  travelers: [{ id: 'u-an', name: 'An' }, { id: 'u-binh', name: 'Binh' }],
  dailyBudgetPerPerson: 100000, homeCurrency: 'VND', status: 'ACTIVE', createdAt: '2026-12-01T00:00:00.000Z',
  expenses: [],
}
// The member's phone joined the trip: same travelers in the same order, other ids.
const memberTrip: Trip = {
  ...treasurerTrip, travelers: [{ id: 't1', name: 'An' }, { id: 't2', name: 'Binh' }], sync: { groupKey: 'trip-1', meId: 't2' },
}
const lunch: Expense = {
  id: 'x-1', amount: 20000, payerId: 't2', category: 'food', date: '2026-12-03',
  split: [{ travelerId: 't1', share: 10000 }, { travelerId: 't2', share: 10000 }], updatedAt: '2026-12-03T05:00:00.000Z',
}

const openCode = (code: string) =>
  render(
    <MemoryRouter initialEntries={[`/expenses?d=${code}`]}>
      <Routes>
        <Route path="/expenses" element={<ReceiveExpensesPage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('ReceiveExpensesPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    useTripStore.setState({ trips: { 'trip-1': treasurerTrip }, activeTripId: null })
  })

  it('previews, merges and reports "Added 1 expense" with the treasurer\'s traveler ids', () => {
    openCode(encodeExpenses(memberTrip, [lunch]))
    expect(screen.getByText('1 expense from Binh.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add to wallet' }))
    expect(screen.getByRole('status')).toHaveTextContent('Added 1 expense')
    const saved = useTripStore.getState().trips['trip-1']!.expenses!
    expect(saved).toHaveLength(1)
    expect(saved[0]!.payerId).toBe('u-binh')
  })

  it('skips the same code scanned a second time', () => {
    const code = encodeExpenses(memberTrip, [lunch])
    const first = openCode(code)
    fireEvent.click(screen.getByRole('button', { name: 'Add to wallet' }))
    first.unmount()
    openCode(code)
    fireEvent.click(screen.getByRole('button', { name: 'Add to wallet' }))
    expect(screen.getByRole('status')).toHaveTextContent('Added 0 expenses')
    expect(screen.getByRole('status')).toHaveTextContent('1 was already in the wallet and was skipped.')
    expect(useTripStore.getState().trips['trip-1']!.expenses).toHaveLength(1)
  })

  it('explains when the trip is not on this phone', () => {
    useTripStore.setState({ trips: {}, activeTripId: null })
    openCode(encodeExpenses(memberTrip, [lunch]))
    expect(screen.getByRole('alert')).toHaveTextContent('not on this phone')
  })
})
