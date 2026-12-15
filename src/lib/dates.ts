const AREA = "Europe/Madrid"

const fromatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: AREA,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
})

// How much is Madrid ahead of UTC at a given moment (in ms)?
function timeLagMadrid(instant: number): number {
  const parts = Object.fromEntries(
    fromatter.formatToParts(new Date(instant)).map((p) => [p.type, p.value]),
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

// Convert “2026-12-15” + “22:00” (Madrid time) to ISO format instantly
export function madridToISO(day: string, hour: string): string {
  const [year, month, d] = day.split("-").map(Number)
  const [h, min] = hour.split(":").map(Number)
  const likeUtc = Date.UTC(year, month - 1, d, h, min)
  let instant = likeUtc - timeLagMadrid(likeUtc)
  instant = likeUtc - timeLagMadrid(instant)
  return new Date(instant).toISOString()
}