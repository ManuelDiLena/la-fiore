import { useId, type ReactNode } from "react"
import { FioreShield } from "@/components/FioreShield"
import { cn } from "@/lib/utils"

// Original crests of the rival teams. Same shape and proportions as the La Fiore crest.
const OUTER = "M16 14H184V112C184 168 148 200 100 220C52 200 16 168 16 112Z"
const INNER = "M27 25H173V112C173 159 143 188 100 208C57 188 27 159 27 112Z"

type Design = { label: string; border: string; inner: string; art: ReactNode }

const generic: Design = {
  label: "Escudo",
  border: "#6B5F8A",
  inner: "#8E83AD",
  art: (
    <>
      <rect width="200" height="230" fill="#2A2140" />
      <path d="M100 60L130 76V112C130 134 118 148 100 158C82 148 70 134 70 112V76Z" fill="none" stroke="#8E83AD" strokeWidth="4" />
    </>
  ),
}

const designs: Record<string, Design> = {
  "rayo valenciano": {
    label: "Rayo Valenciano",
    border: "#2563EB",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#0B0B10" />
        <path d="M16 14H184V74H16Z" fill="#1D4ED8" />
        <path d="M100 14L184 14V74Z" fill="#2563EB" opacity="0.6" />
        <path d="M121 30L70 126H100L82 204L142 100H110L132 30Z" fill="#FFFFFF" />
        <path d="M118 36L76 120H104L90 188L134 104H106L126 36Z" fill="#38BDF8" />
        <text x="45" y="140" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="46" fontWeight="900" fill="#FFFFFF">R</text>
        <text x="157" y="140" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="46" fontWeight="900" fill="#FFFFFF">V</text>
      </>
    ),
  },
  "valhalla": {
    label: "Valhalla",
    border: "#FFFFFF",
    inner: "#9CA3AF",
    art: (
      <>
        <rect width="200" height="230" fill="#0A0A0A" />
        <path d="M16 14H184V120H16Z" fill="#F5F5F5" />
        <path d="M16 120H184V134H16Z" fill="#0A0A0A" />
        <path d="M16 134l12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12 12 12 12-12v-8H16Z" fill="#F5F5F5" />
        <path d="M66 98C66 62 134 62 134 98V112H66Z" fill="#0A0A0A" />
        <path d="M66 100H134" stroke="#F5F5F5" strokeWidth="5" />
        <path d="M95 72H105V116H95Z" fill="#0A0A0A" />
        <path d="M70 82C44 80 34 58 40 36C50 56 62 62 72 64Z" fill="#0A0A0A" />
        <path d="M130 82C156 80 166 58 160 36C150 56 138 62 128 64Z" fill="#0A0A0A" />
        <path d="M100 202V160M100 180L82 160M100 180L118 160" stroke="#F5F5F5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  "falla alemania": {
    label: "Falla Alemania",
    border: "#FACC15",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#111111" />
        <path d="M16 76H184V152H16Z" fill="#DC2626" />
        <path d="M16 152H184V230H16Z" fill="#FACC15" />
        <path d="M100 36C112 58 132 70 130 98C128 120 114 130 100 130C86 130 72 120 72 98C72 82 82 76 86 62C92 70 94 74 98 74C94 60 96 48 100 36Z" fill="#F97316" />
        <path d="M100 74C108 88 118 94 116 108C115 118 108 124 100 124C92 124 85 118 85 108C85 98 92 92 100 74Z" fill="#FDE047" />
        <text x="100" y="196" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="30" fontWeight="900" letterSpacing="3" fill="#111111">FA</text>
      </>
    ),
  },
  "ladyboys": {
    label: "Ladyboys",
    border: "#F472B6",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#2563EB" />
        <path d="M200 0V230H0Z" fill="#EC4899" />
        <path d="M200 0L0 230" stroke="#FFFFFF" strokeWidth="8" />
        <g transform="translate(-26 -10) scale(0.9)">
        <path d="M62 92L72 58L88 78L100 48L112 78L128 58L138 92Z" fill="#FFFFFF" />
        <rect x="62" y="94" width="76" height="12" rx="3" fill="#FFFFFF" />
        <circle cx="72" cy="56" r="5" fill="#FFFFFF" />
        <circle cx="100" cy="46" r="5" fill="#FFFFFF" />
        <circle cx="128" cy="56" r="5" fill="#FFFFFF" />
        </g>
        <path transform="translate(28 8)" d="M100 186C84 172 70 162 70 148C70 138 78 132 86 132C92 132 97 135 100 140C103 135 108 132 114 132C122 132 130 138 130 148C130 162 116 172 100 186Z" fill="#FFFFFF" />
      </>
    ),
  },
  "edelgays": {
    label: "Edelgays",
    border: "#FFFFFF",
    inner: "#A7F3D0",
    art: (
      <>
        <rect width="200" height="230" fill="#14532D" />
        <path d="M16 14H184V36H16Z" fill="#EF4444" /><path d="M16 36H184V58H16Z" fill="#F97316" />
        <path d="M16 58H184V80H16Z" fill="#FACC15" />
        <g transform="translate(100 140)">
        <g fill="#FFFFFF" stroke="#D1FAE5" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 0L-9 -46L0 -64L9 -46Z" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(45)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(90)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(135)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(180)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(225)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(270)" />
        <path d="M0 0L-9 -46L0 -64L9 -46Z" transform="rotate(315)" />
        </g>
        <circle r="14" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        </g>
      </>
    ),
  },
  "llave maestra": {
    label: "Llave Maestra",
    border: "#D4AF37",
    inner: "#FDE68A",
    art: (
      <>
        <rect width="200" height="230" fill="#1E293B" />
        <path d="M16 14H184V120H16Z" fill="#0F172A" />
        <g transform="rotate(-35 100 120)">
        <circle cx="100" cy="66" r="30" fill="none" stroke="#D4AF37" strokeWidth="14" />
        <circle cx="100" cy="66" r="9" fill="#D4AF37" />
        <rect x="93" y="94" width="14" height="92" fill="#D4AF37" />
        <rect x="107" y="150" width="20" height="10" fill="#D4AF37" />
        <rect x="107" y="170" width="14" height="10" fill="#D4AF37" />
        <rect x="107" y="130" width="14" height="10" fill="#D4AF37" />
        </g>
        <path d="M16 196H184V230H16Z" fill="#D4AF37" opacity="0.18" />
      </>
    ),
  },
  "los papis": {
    label: "Los Papis",
    border: "#F97316",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#7C2D12" />
        <path d="M16 14H184V96H16Z" fill="#F97316" />
        <circle cx="100" cy="98" r="34" fill="#FDBA74" />
        <path d="M66 92C66 56 134 56 134 92C122 78 110 74 100 74C90 74 78 78 66 92Z" fill="#431407" />
        <circle cx="88" cy="98" r="4" fill="#431407" /><circle cx="112" cy="98" r="4" fill="#431407" />
        <path transform="translate(50 56) scale(0.5)" d="M100 134C90 120 70 118 56 126C48 131 46 140 54 144C64 148 76 140 88 142C94 143 98 146 100 150C102 146 106 143 112 142C124 140 136 148 146 144C154 140 152 131 144 126C130 118 110 120 100 134Z" fill="#431407" />
        <text x="100" y="196" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="26" fontWeight="900" letterSpacing="2" fill="#FDBA74">PAPIS</text>
      </>
    ),
  },
  "germanor futbol base": {
    label: "Germanor Futbol Base",
    border: "#16A34A",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#FFFFFF" />
        <path d="M16 14H100V230H16Z" fill="#15803D" />
        <path d="M100 14H184V230H100Z" fill="#FFFFFF" />
        <path d="M16 108H184V128H16Z" fill="#FACC15" />
        <circle cx="100" cy="118" r="38" fill="#FFFFFF" stroke="#111111" strokeWidth="5" />
        <path d="M100 98L119 112L112 134H88L81 112Z" fill="#111111" />
        <path d="M100 98V82M119 112L135 106M112 134L122 148M88 134L78 148M81 112L65 106" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        <rect x="16" y="166" width="168" height="34" fill="#14532D" />
        <text x="100" y="192" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="26" fontWeight="900" letterSpacing="4" fill="#FFFFFF">GFB</text>
      </>
    ),
  },
  "atletico canovas": {
    label: "Atlético Cánovas",
    border: "#DC2626",
    inner: "#FFFFFF",
    art: (
      <>
        <rect width="200" height="230" fill="#FFFFFF" />
        <path d="M16 14H44V230H16Z M72 14H100V230H72Z M128 14H156V230H128Z" fill="#DC2626" />
        <circle cx="100" cy="104" r="46" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="6" />
        <text x="100" y="118" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="40" fontWeight="900" fill="#FFFFFF">AC</text>
        <path d="M100 40l4 9h10l-8 6 3 10-9-6-9 6 3-10-8-6h10Z" fill="#FACC15" />
      </>
    ),
  },
}

// "Atlético Cánovas" and "Atletico Canovas" are the same name here
export function normalizeTeamName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
}

type TeamShieldProps = {
  name: string
  className?: string
  // Next to the team name in text: the screen reader does not need to announce it
  decorative?: boolean
}

export function TeamShield({ name, className, decorative = false }: TeamShieldProps) {
  const clipId = `shield-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const key = normalizeTeamName(name)

  if (key === "la fiore") {
    return <FioreShield className={className} withName={false} decorative={decorative} />
  }

  const design = designs[key] ?? generic
  return (
    <svg
      viewBox="0 0 200 230"
      className={cn("shrink-0", className)}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `Escudo de ${name}` })}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={OUTER} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{design.art}</g>
      <path d={OUTER} fill="none" stroke={design.border} strokeWidth="6" strokeLinejoin="round" />
      <path d={INNER} fill="none" stroke={design.inner} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
