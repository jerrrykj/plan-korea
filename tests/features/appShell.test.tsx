// Smoke test of the first-run flow: choose a mode -> Home with 5 tabs -> switch mode in Settings.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../../src/App'
import i18n from '../../src/i18n'
import { useSettingsStore } from '../../src/store/settingsStore'
import { useTripStore } from '../../src/store/tripStore'

function renderApp() {
  return render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}

describe('app shell', () => {
  beforeEach(async () => {
    localStorage.clear()
    window.location.hash = ''
    useSettingsStore.setState({ mode: null })
    useTripStore.setState({ trips: {}, activeTripId: null })
    await i18n.changeLanguage('en')
  })

  it('asks for a mode on first launch, then shows Home with 5 tabs and only the two start buttons', async () => {
    renderApp()
    await userEvent.click(screen.getByRole('button', { name: /Visitor · English/ }))
    const nav = screen.getByRole('navigation')
    for (const label of ['Home', 'Plan', 'Explore', 'Wallet', 'Memories']) {
      expect(nav).toHaveTextContent(label)
    }
    expect(screen.getByRole('link', { name: 'Create a trip' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Load Sample Data/ })).toBeInTheDocument()
    expect(screen.queryByText('Taxi card')).not.toBeInTheDocument()
  })

  it('shows the countdown and Visitor quick actions once a trip exists', () => {
    useSettingsStore.setState({ mode: 'visitor' })
    useTripStore.getState().saveTrip({
      name: 'Far future trip',
      city: 'Seoul',
      startDate: '2099-01-01',
      endDate: '2099-01-04',
      travelers: [{ id: 't1', name: 'Minh' }],
      dailyBudgetPerPerson: 50000,
      homeCurrency: 'USD',
    })
    renderApp()
    expect(screen.getByRole('heading', { name: 'Far future trip' })).toBeInTheDocument()
    expect(screen.getByText(/days to go/)).toBeInTheDocument()
    expect(screen.getByText('Taxi card')).toBeInTheDocument()
  })

  it('switches to Korean and hides Visitor-only actions after choosing Local in Settings', async () => {
    useSettingsStore.setState({ mode: 'visitor' })
    useTripStore.getState().saveTrip({
      name: 'Trip',
      city: 'Seoul',
      startDate: '2099-01-01',
      endDate: '2099-01-02',
      travelers: [{ id: 't1', name: 'Minh' }],
      dailyBudgetPerPerson: 50000,
      homeCurrency: 'USD',
    })
    renderApp()
    await userEvent.click(screen.getByRole('link', { name: 'Open settings' }))
    await userEvent.click(screen.getByRole('button', { name: /현지인 · 한국어/ }))
    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '뒤로' }))
    expect(screen.getByText('주변 맛집')).toBeInTheDocument()
    expect(screen.queryByText('택시 카드')).not.toBeInTheDocument()
  })
})
