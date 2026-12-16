// Full-screen photos behind the first-launch screen: the photo on screen cross-fades in and slowly
// pushes in; the next one is already loaded so the change never shows an empty frame.
import { MAP_PLACES, heroPhoto } from '../../config/mapPlaces'

export function CinemaSlides({ index }: { index: number }) {
  const next = (index + 1) % MAP_PLACES.length
  return (
    <div aria-hidden="true" className="fixed inset-0 overflow-hidden bg-[#0b0d18]">
      {MAP_PLACES.map((p, i) => {
        const photo = heroPhoto(p.id)
        if (!photo || (i !== index && i !== next && i !== (index - 1 + MAP_PLACES.length) % MAP_PLACES.length)) return null
        return (
          <div
            key={p.id}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${i === index ? 'opacity-100' : 'opacity-0'}`}
          >
            <img
              key={i === index ? `on-${index}` : 'off'}
              src={photo.large}
              srcSet={`${photo.small} 1080w, ${photo.large} 1920w`}
              sizes="100vw"
              alt=""
              decoding="async"
              className={`h-full w-full object-cover ${i === index ? 'cinema-push' : ''}`}
            />
          </div>
        )
      })}
      {/* Phones: dark from the bottom, where the choices are. Desktop: dark from the left. */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d18]/45 via-[#0b0d18]/5 via-35% to-[#0b0d18]/95 to-75% lg:bg-gradient-to-r lg:from-[#0b0d18]/90 lg:via-[#0b0d18]/45 lg:to-[#0b0d18]/5" />
    </div>
  )
}
