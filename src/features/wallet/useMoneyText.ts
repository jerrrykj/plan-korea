// "₩32,500 (≈ $22.75)": KRW plus the home currency when the trip has an exchange rate (F6.3).
import { useTranslation } from 'react-i18next'
import { formatHome, formatKrw } from '../../core/money'
import type { Trip } from '../../data/tripSchema'

export function useMoneyText(trip: Trip): (amountKrw: number) => string {
  const { i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  return (amount) => {
    const home = formatHome(amount, trip.exchangeRate, trip.homeCurrency, locale)
    return home ? `${formatKrw(amount, locale)} (≈ ${home})` : formatKrw(amount, locale)
  }
}
