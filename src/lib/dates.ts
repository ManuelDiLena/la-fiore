const AREA = "Europe/Madrid"

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: AREA,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
})

function gapMadrid(instant: number): number {
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(instant)).map((p) => [p.type, p.value]),
  )
  const likeUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
  )
  return likeUtc - Math.floor(instant / 60000) * 60000
}

// Convert "2026-12-15" + "22:00" (Madrid time) into an ISO-formatted timestamp.
export function madridAISO(day: string, hour: string): string {
  const [year, month, d] = day.split("-").map(Number)
  const [h, min] = hour.split(":").map(Number)
  const likeUtc = Date.UTC(year, month - 1, d, h, min)
  let instant = likeUtc - gapMadrid(likeUtc)
  instant = likeUtc - gapMadrid(instant)
  return new Date(instant).toISOString()
}