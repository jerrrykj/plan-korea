// Settings data card: import errors are readable, import replaces only after confirmation, reset asks first.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildBackup } from '../../src/data/backup'
import type { Trip } from '../../src/data/tripSchema'
import { DataSection } from '../../src/features/settings/DataSection'
import i18n from '../../src/i18n'
import { useTripStore } from '../../src/store/tripStore'

const trip = (id: string, name: string): Trip => ({
  id,
  name,
  city: 'Seoul',
  startDate: '2026-12-10',
  endDate: '2026-12-13',
  travelers: [{ id: 't1', name: 'Minh' }],
  dailyBudgetPerPerson: 50000,
  homeCurrency: 'USD',
  status: 'DRAFT',
  createdAt: '2026-12-03T00:00:00.000Z',
})

const file = (text: string) => new File([text], 'backup.json', { type: 'application/json' })

function renderSection() {
  render(
    <MemoryRouter>
      <DataSection />
    </MemoryRouter>,
  )
}

describe('DataSection', () => {
  beforeEach(async () => {
    localStorage.clear()
    useTripStore.setState({ trips: {}, activeTripId: null })
    await i18n.changeLanguage('en')
  })

  it('explains a bad import file and changes nothing', async () => {
    useTripStore.setState({ trips: { a: trip('a', 'Mine') }, activeTripId: 'a' })
    renderSection()
    await userEvent.upload(screen.getByLabelText('Import JSON', { selector: 'input' }), file('not json'))
    expect(await screen.findByText(/not valid JSON/)).toBeInTheDocument()
    expect(useTripStore.getState().trips.a!.name).toBe('Mine')
  })

  it('imports right away when there is no data', async () => {
    renderSection()
    const backup = buildBackup({ trips: { b: trip('b', 'Imported') }, activeTripId: 'b' }, new Date())
    await userEvent.upload(screen.getByLabelText('Import JSON', { selector: 'input' }), file(JSON.stringify(backup)))
    expect(await screen.findByText('Imported 1 trip.')).toBeInTheDocument()
    expect(useTripStore.getState().activeTripId).toBe('b')
  })

  it('asks before replacing existing trips', async () => {
    useTripStore.setState({ trips: { a: trip('a', 'Mine') }, activeTripId: 'a' })
    renderSection()
    const backup = buildBackup({ trips: { b: trip('b', 'Imported') }, activeTripId: 'b' }, new Date())
    await userEvent.upload(screen.getByLabelText('Import JSON', { selector: 'input' }), file(JSON.stringify(backup)))
    expect(await screen.findByText('This will replace your current trips. Continue?')).toBeInTheDocument()
    expect(useTripStore.getState().activeTripId).toBe('a') // not yet
    await userEvent.click(screen.getByRole('button', { name: 'Replace' }))
    expect(Object.keys(useTripStore.getState().trips)).toEqual(['b'])
  })

  it('resets only after confirmation', async () => {
    useTripStore.setState({ trips: { a: trip('a', 'Mine') }, activeTripId: 'a' })
    renderSection()
    await userEvent.click(screen.getByRole('button', { name: 'Reset all data' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(useTripStore.getState().activeTripId).toBe('a')
    await userEvent.click(screen.getByRole('button', { name: 'Reset all data' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete all' }))
    expect(useTripStore.getState().trips).toEqual({})
    expect(screen.getByText('All trips were deleted.')).toBeInTheDocument()
  })

  it('disables export and reset when there is nothing to save', () => {
    renderSection()
    expect(screen.getByRole('button', { name: 'Export JSON' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reset all data' })).toBeDisabled()
  })
})
