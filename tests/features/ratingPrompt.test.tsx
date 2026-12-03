import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RatingPrompt } from '../../src/features/plan/RatingPrompt'
import i18n from '../../src/i18n'

describe('RatingPrompt (F5.1)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('asks for a rating and reports the chosen stars', () => {
    const onRate = vi.fn()
    render(<RatingPrompt value={undefined} onRate={onRate} onSkip={() => {}} />)
    expect(screen.getByText('How was it?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: '4 stars' }))
    expect(onRate).toHaveBeenCalledWith(4)
  })

  it('can be skipped', () => {
    const onSkip = vi.fn()
    render(<RatingPrompt value={undefined} onRate={() => {}} onSkip={onSkip} />)
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }))
    expect(onSkip).toHaveBeenCalled()
  })

  it('shows an existing rating without the skip button', () => {
    render(<RatingPrompt value={2} onRate={() => {}} onSkip={() => {}} />)
    expect(screen.getByText('Your rating')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '2 stars' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.queryByRole('button', { name: 'Not now' })).not.toBeInTheDocument()
  })
})
