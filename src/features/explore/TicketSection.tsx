// Ticket and booking block in the place detail: price, how to book, tips, official link, sources.
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatKrwRange } from '../../core/money'
import { ticketPriceKind } from '../../core/tickets'
import type { Ticket } from '../../data/ticketSchema'

const BOOKING_STYLE: Record<Ticket['booking'], string> = {
  free: 'bg-emerald-50 text-emerald-800',
  onsite: 'bg-slate-900/[0.05] text-slate-700',
  online: 'bg-amber-50 text-amber-800',
  reservation: 'bg-rose-50 text-rose-800',
}

interface TicketSectionProps {
  ticket: Ticket
  /** Heading; defaults to "Tickets and booking" (the season list passes the place name). */
  title?: ReactNode
  /** Extra buttons under the booking link. */
  children?: ReactNode
  /** Optional photo banner at the top of the card. */
  media?: ReactNode
}

export function TicketSection({ ticket, title, children, media }: TicketSectionProps) {
  const { t, i18n } = useTranslation()
  const titleId = useId()
  const ko = i18n.language === 'ko'
  const locale = ko ? 'ko-KR' : 'en-US'
  const kind = ticketPriceKind(ticket)

  return (
    <section aria-labelledby={titleId} className="space-y-2 rounded-2xl border border-edge/90 bg-surface/70 p-3.5 shadow-card">
      {media}
      <h3 id={titleId} className="text-sm font-semibold text-slate-900">
        {title ?? t('tickets.title')}
      </h3>
      <p className="flex flex-wrap items-center gap-2 text-sm text-slate-800">
        <span className="font-semibold">
          {kind === 'free' && t('tickets.free')}
          {kind === 'varies' && t('tickets.varies')}
          {kind === 'price' && ticket.adultKrw && t('tickets.adult', { price: formatKrwRange(ticket.adultKrw, locale) })}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${BOOKING_STYLE[ticket.booking]}`}>
          {t(`tickets.booking.${ticket.booking}`)}
        </span>
      </p>
      <p className="text-sm text-slate-700">{ko ? ticket.ko : ticket.en}</p>
      <a
        href={ticket.officialUrl}
        target="_blank"
        rel="noreferrer"
        className="flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white"
      >
        {ticket.booking === 'free' ? t('tickets.officialSite') : t('tickets.book')}
      </a>
      {children}
      <p className="text-xs text-slate-500">
        {t('tickets.checked', { date: ticket.checkedAt })}{' '}
        {ticket.sources.map((url, i) => (
          <a key={url} href={url} target="_blank" rel="noreferrer" className="underline">
            {t('tickets.source', { number: i + 1 })}
            {i < ticket.sources.length - 1 ? ', ' : ''}
          </a>
        ))}
      </p>
    </section>
  )
}
