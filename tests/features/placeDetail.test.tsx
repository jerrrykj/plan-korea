import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import { PlaceSchema } from '../../src/data/placeSchema'
import { PlaceDetail } from '../../src/features/explore/PlaceDetail'
import i18n from '../../src/i18n'

const kyoja = PlaceSchema.parse(places.find((p) => p.id === 'MD-001'))

describe('PlaceDetail', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('shows both names, price, hours and Naver buttons', () => {
    render(<MemoryRouter><PlaceDetail place={kyoja} distanceM={1200} onBack={() => {}} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Myeongdong Kyoja Main Store' })).toBeInTheDocument()
    expect(screen.getByText('명동교자 본점')).toBeInTheDocument()
    expect(screen.getByText('₩11,000–13,000 per person')).toBeInTheDocument()
    expect(screen.getAllByText('10:30–21:00')).toHaveLength(7)
    expect(screen.getByRole('link', { name: 'Open in Naver Map' })).toHaveAttribute(
      'href',
      expect.stringContaining('map.naver.com/p/search/'),
    )
    expect(screen.getByRole('link', { name: 'Read reviews on Naver' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy Korean name' })).toBeInTheDocument()
  })

  it('puts the Korean name first in Korean', async () => {
    await i18n.changeLanguage('ko')
    render(<MemoryRouter><PlaceDetail place={kyoja} distanceM={1200} onBack={() => {}} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: '명동교자 본점' })).toBeInTheDocument()
    expect(screen.getByText('네이버 지도에서 열기')).toBeInTheDocument()
  })
})
