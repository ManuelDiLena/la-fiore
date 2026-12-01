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

export const formatLongDate = (value: string) => longDate.format(toDate(value))
export const formatShortDate = (value: string) => shortDate.format(toDate(value))
export const formatTime = (value: string) => time.format(toDate(value))