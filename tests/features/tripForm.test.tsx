// Trip form flow: errors appear on Save, then a valid trip is stored.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '../../src/i18n'
import TripFormPage from '../../src/features/plan/TripFormPage'
import { useActiveTrip, useTripStore } from '../../src/store/tripStore'

// Leaflet needs a real browser layout; the map is replaced by a stub in this test.
vi.mock('../../src/components/LocationPicker', () => ({ LocationPicker: () => null }))

function ActiveTripName() {
  return <p>saved:{useActiveTrip()?.name}</p>
}

function renderForm() {
  return render(
    <MemoryRouter initialEntries={['/plan/new']}>
      <Routes>
        <Route path="/plan/new" element={<TripFormPage mode="create" />} />
        <Route path="/plan" element={<ActiveTripName />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('TripFormPage', () => {
  beforeEach(async () => {
    localStorage.clear()
    useTripStore.setState({ trips: {}, activeTripId: null })
    await i18n.changeLanguage('en')
  })

  it('shows errors on Save and does not store an invalid trip', async () => {
    renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Please fix the highlighted fields.')).toBeInTheDocument()
    expect(screen.getByLabelText('Trip name')).toHaveAttribute('aria-invalid', 'true')
    expect(useTripStore.getState().activeTripId).toBeNull()
  })

  it('shows the end-before-start error', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('First day'), '2026-12-10')
    await userEvent.type(screen.getByLabelText('Last day'), '2026-12-08')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('The last day cannot be before the first day.')).toBeInTheDocument()
  })

  it('saves a valid trip and goes back to Plan', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText('Trip name'), 'Seoul with friends')
    await userEvent.type(screen.getByLabelText('First day'), '2026-12-10')
    await userEvent.type(screen.getByLabelText('Last day'), '2026-12-13')
    await userEvent.type(screen.getByLabelText('Traveler 1'), 'Minh')
    await userEvent.click(screen.getByRole('button', { name: '+ Add traveler' }))
    await userEvent.type(screen.getByLabelText('Traveler 2'), 'Ji-woo')
    await userEvent.type(screen.getByLabelText('Daily budget per person (KRW)'), '50000')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('saved:Seoul with friends')).toBeInTheDocument()
    const trip = Object.values(useTripStore.getState().trips)[0]!
    expect(trip.travelers.map((t) => t.name)).toEqual(['Minh', 'Ji-woo'])
    expect(trip.hotel).toBeUndefined()
  })
})
