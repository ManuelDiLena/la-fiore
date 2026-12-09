const longDate = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

const shortDate = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
})

const time = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit",
  minute: "2-digit",
})

// Without the time, JavaScript would interpret the date as UTC.
const toDate = (value: string) =>
  new Date(value.includes("T") ? value : `${value}T00:00:00`)

const AREA = "Europe/Madrid"

const longDateMatch = new Intl.DateTimeFormat("es-ES", {
  timeZone: AREA,
  weekday: "long",
  day: "numeric",
  month: "long",
})

const shortDateMatch = new Intl.DateTimeFormat("es-ES", {
  timeZone: AREA,
  weekday: "short",
  day: "numeric",
  month: "short",
})

const timeMatch = new Intl.DateTimeFormat("es-ES", {
  timeZone: AREA,
  hour: "2-digit",
  minute: "2-digit",
})

const dayMatch = new Intl.DateTimeFormat("en-CA", { timeZone: AREA })

export const formatLongDate = (value: string) => longDate.format(toDate(value))
export const formatShortDate = (value: string) => shortDate.format(toDate(value))
export const formatTime = (value: string) => time.format(toDate(value))
export const formatLongDateMatch = (iso: string) => longDateMatch.format(new Date(iso))
export const formatShortDateMatch = (iso: string) => shortDateMatch.format(new Date(iso))
export const formatTimeMatch = (iso: string) => timeMatch.format(new Date(iso))
export const dayOfMatch = (iso: string) => dayMatch.format(new Date(iso))

