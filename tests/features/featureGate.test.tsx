// Visitor-only screens (M8) are reachable in Visitor mode and send Local users back Home.
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { FeatureGate } from '../../src/features/communication/FeatureGate'
import { useSettingsStore } from '../../src/store/settingsStore'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>home</p>} />
        <Route path="/phrases" element={<FeatureGate feature="phrasebook"><p>phrases</p></FeatureGate>} />
        <Route path="/checklist" element={<FeatureGate feature="checklist"><p>checklist</p></FeatureGate>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('FeatureGate', () => {
  beforeEach(() => localStorage.clear())

  it('shows a Visitor-only screen in Visitor mode', () => {
    useSettingsStore.setState({ mode: 'visitor' })
    renderAt('/phrases')
    expect(screen.getByText('phrases')).toBeInTheDocument()
  })
  it('sends Local users Home from a Visitor-only screen', () => {
    useSettingsStore.setState({ mode: 'local' })
    renderAt('/phrases')
    expect(screen.getByText('home')).toBeInTheDocument()
  })
  it('lets both modes use shared features', () => {
    useSettingsStore.setState({ mode: 'local' })
    renderAt('/checklist')
    expect(screen.getByText('checklist')).toBeInTheDocument()
  })
})
