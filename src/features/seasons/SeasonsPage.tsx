// "What to do this season" (#/explore/seasons): places and their tickets grouped by season,
// opening on the current season in Korea, with the chosen city's places first.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { BackIcon } from '../../components/icons'
import { SEASONS, seasonOfMonth, ticketsForSeason, type Season } from '../../core/tickets'
import { naverMapSearchUrl } from '../../core/naverLinks'
import { loadTickets, type Ticket } from '../../data/ticketSchema'
import { useLoaded } from '../../hooks/useLoaded'
import { usePlacesStore } from '../../store/placesStore'
import { TicketSection } from '../explore/TicketSection'
import { useSeoulToday } from '../home/useSeoulToday'
import { TicketPhoto } from './TicketPhoto'

function SeasonCard({ ticket }: { ticket: Ticket }) {
  const { t, i18n } = useTranslation()
  const name = i18n.language === 'ko' ? ticket.nameKo : ticket.nameEn
  return (
    <TicketSection
      ticket={ticket}
      media={<TicketPhoto ticket={ticket} />}
      title={
        <>
          {name} <span className="font-normal text-slate-500">· {t('seasons.area', { city: t(`destinations.${ticket.destination}`) })}</span>
        </>
      }
    >
      <a
        href={naverMapSearchUrl(ticket.nameKo)}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-800"
      >
        {t('place.openNaver')}
      </a>
    </TicketSection>
  )
}

function SeasonList({ title, tickets }: { title: string; tickets: Ticket[] }) {
  if (tickets.length === 0) return null
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      {tickets.map((ticket) => (
        <SeasonCard key={ticket.id} ticket={ticket} />
      ))}
    </section>
  )
}

export default function SeasonsPage() {
  const { t } = useTranslation()
  const today = useSeoulToday()
  const [season, setSeason] = useState<Season>(() => seasonOfMonth(Number(today.slice(5, 7))))
  const destination = usePlacesStore((s) => s.destination)
  const loaded = useLoaded(loadTickets)

  return (
    <div className="space-y-4 px-4 pb-6 pt-4">
      <Link to="/explore" className="-ml-1 flex min-h-11 items-center gap-1 text-sm text-slate-600">
        <BackIcon className="h-5 w-5" />
        {t('nav.explore')}
      </Link>
      <header>
        <h1 className="text-xl font-extrabold text-slate-900">{t('seasons.title')}</h1>
        <p className="text-sm text-slate-600">{t('seasons.help')}</p>
      </header>

      <div role="tablist" aria-label={t('seasons.title')} className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-200/70 p-1">
        {SEASONS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={s === season}
            onClick={() => setSeason(s)}
            className={`min-h-11 rounded-xl text-sm font-semibold ${s === season ? 'bg-surface/70 text-slate-900 shadow-card' : 'text-slate-600'}`}
          >
            {t(`seasons.${s}`)}
          </button>
        ))}
      </div>

      {loaded.status === 'loading' && <p className="text-sm text-slate-500">{t('seasons.loading')}</p>}
      {loaded.status === 'error' && <p className="text-sm text-rose-700">{t('seasons.error')}</p>}
      {loaded.status === 'ready' && <SeasonLists tickets={loaded.data} season={season} destination={destination} />}
    </div>
  )
}

function SeasonLists({ tickets, season, destination }: { tickets: Ticket[]; season: Season; destination: string }) {
  const { t } = useTranslation()
  const { seasonal, allYear } = ticketsForSeason(tickets, season, destination)
  return (
    <>
      <SeasonList title={t('seasons.best', { season: t(`seasons.${season}`) })} tickets={seasonal} />
      <SeasonList title={t('seasons.allYear')} tickets={allYear} />
    </>
  )
}
