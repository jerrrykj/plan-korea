// Taxi card (F8.3): the hotel's name and Korean address in large text, to show the driver.
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import { TAXI_PHRASE } from '../../config/communication'
import { useActiveTrip } from '../../store/tripStore'
import { ShowToStaff } from './ShowToStaff'

export default function TaxiCardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const hotel = useActiveTrip()?.hotel
  const address = hotel?.addressKo?.trim()

  if (!hotel || !address) {
    return (
      <>
        <BackHeader title={t('taxi.title')} to="/" />
        <div className="px-4">
          <Card className="space-y-3">
            <p className="text-slate-700">{hotel ? t('taxi.noAddress') : t('taxi.noHotel')}</p>
            <Link to={hotel ? '/plan/edit' : '/plan/new'} className={`${PRIMARY_BUTTON} w-full`}>
              {hotel ? t('trip.edit') : t('home.createTrip')}
            </Link>
          </Card>
        </div>
      </>
    )
  }

  return (
    <ShowToStaff korean={[TAXI_PHRASE, hotel.name, address]} onClose={() => navigate('/')}>
      <p>{t('taxi.help')}</p>
    </ShowToStaff>
  )
}
