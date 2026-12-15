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

const toDate = (value: string) => new Date(value.includes("T") ? value : `${value}T00:00:00`)

export const formatLongDate = (value: string) => longDate.format(toDate(value))
export const formatShortDate = (value: string) => shortDate.format(toDate(value))
export const formatTime = (value: string) => time.format(toDate(value))

// Match dates and times: always in mainland Spain time
const AREA = "Europe/Madrid"

const dateLongMatch = new Intl.DateTimeFormat("es-ES", {
  timeZone: AREA,
  weekday: "long",
  day: "numeric",
  month: "long",
})

const dateShortMatch = new Intl.DateTimeFormat("es-ES", {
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

export const formatDateLongMatch = (iso: string) =>
  dateLongMatch.format(new Date(iso))
export const formatDateShortMatch = (iso: string) =>
  dateShortMatch.format(new Date(iso))
export const formatTimeMatch = (iso: string) => timeMatch.format(new Date(iso))

// Date and time in Madrid, in the YYYY-MM-DD format, for comparison and grouping purposes
export const matchDay = (iso: string) => dayMatch.format(new Date(iso))