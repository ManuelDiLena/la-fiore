export type WhatsappMessageData = {
  home: string
  away: string
  round: number
  dateText: string | null
  timeText: string | null
  pitch: string | null
  going: string[]
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function buildWhatsappMessage(data: WhatsappMessageData): string {
  const when =
    data.dateText && data.timeText
      ? `${capitalize(data.dateText)}, ${data.timeText} h`
      : "Fecha por decidir"
  const where = data.pitch ? `Campo ${data.pitch}` : "Campo por confirmar"
  const convocated =
    data.going.length === 0
      ? ["✅ Convocados: todavía no hay nadie confirmado"]
      : [`✅ Convocados (${data.going.length}):`, ...data.going.map((name) => `• ${name}`)]

  return [
    `⚽ ${data.home} vs ${data.away} · Jornada ${data.round}`,
    `📅 ${when}`,
    `📍 ${where}`,
    ...convocated,
  ].join("\n")
}

// Opens WhatsApp (app or web) with the message ready: the person chooses the group.
// api.whatsapp.com instead of wa.me: the wa.me redirect can turn emojis into "?" on some devices
export const whatsappUrl = (message: string) =>
  `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`