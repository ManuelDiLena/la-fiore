import { CalendarDays, Clock, MapPin, Shield } from "lucide-react"
import { Link } from "react-router"
import { FioreShield } from "@/components/FioreShield"
import { Badge } from "@/components/ui/badge"
import { responses } from "@/config/responses"
import { formatDateLongMatch, formatTimeMatch } from "@/lib/format"
import type { NextMatch } from "@/types"

function Team({ name, isOurs }: { name: string; isOurs: boolean }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      {isOurs ? (
        <FioreShield className="h-20 md:h-28" withName={false} />
      ) : (
        <Shield
          className="size-20 text-white/50 md:size-28"
          strokeWidth={1}
          aria-hidden="true"
        />
      )}
      <p className="text-sm font-bold text-balance md:text-xl">{name}</p>
    </div>
  )
}

export function NextMatchCard({ match }: { match: NextMatch }) {
  const availability = match.availability
  const myResponse = responses.find((r) => r.value === availability?.mine)
  const us = <Team name={match.ownName} isOurs />
  const them = <Team name={match.rival} isOurs={false} />

  return (
    <section
      aria-labelledby="next-match-title"
      className="rounded-2xl border border-lavanda/30 bg-linear-to-br from-primary via-fiore to-card p-5 text-white md:p-8"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="next-match-title" className="text-lg font-semibold">
          Próximo partido
        </h2>
        <Badge variant="secondary">Jornada {match.round}</Badge>
      </div>

      <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {match.isHome ? us : them}
        <span className="text-2xl font-black text-lavanda md:text-4xl">VS</span>
        {match.isHome ? them : us}
      </div>

      <ul className="flex flex-col items-center gap-2 text-sm md:flex-row md:justify-center md:gap-6">
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span className="first-letter:uppercase">
            {formatDateLongMatch(match.date)}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-4" aria-hidden="true" />
          {formatTimeMatch(match.date)} h
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {match.venue}
        </li>
      </ul>

      {availability && (
        <div className="mt-5 flex flex-col items-center gap-1.5 text-center text-sm">
          <p>
            <span className="font-semibold">Convocatoria {availability.state}</span>
            {" · "}
            {availability.going.length} van · {availability.doubt} con duda ·{" "}
            {availability.notGoing} no van · {availability.pending} sin responder
          </p>
          {myResponse && <p>Tu respuesta: {myResponse.button}</p>}
          {availability.going.length > 0 && (
            <details className="max-w-full">
              <summary className="cursor-pointer underline-offset-2 hover:underline">
                Ver quién va
              </summary>
              <p className="mt-1 text-balance">{availability.going.join(", ")}</p>
            </details>
          )}
        </div>
      )}

      <Link
        to="/convocatorias"
        className="mt-6 block rounded-lg bg-white px-6 py-2.5 text-center text-sm font-semibold text-fiore transition-colors hover:bg-secondary md:mx-auto md:w-fit"
      >
        {availability?.state === "abierta" && !availability.mine
          ? "Responder ahora"
          : "Ver convocatoria"}
      </Link>
    </section>
  )
}