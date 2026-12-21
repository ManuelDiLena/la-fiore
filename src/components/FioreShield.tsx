type ShieldProps = {
  className?: string
  withName?: boolean
  // Next to the name in text: the screen reader does not need to announce it
  decorative?: boolean
}

export function FioreShield({ className, withName = true, decorative = false }: ShieldProps) {
  return (
    <svg
      viewBox="0 0 200 230"
      className={className}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": "Escudo de La Fiore" })}
    >
      <path
        d="M16 14H184V112C184 168 148 200 100 220C52 200 16 168 16 112Z"
        fill="#4C2A85"
        stroke="#C4B5FD"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M27 25H173V112C173 159 143 188 100 208C57 188 27 159 27 112Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {withName && (
        <text
          x="100"
          y="54"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="23"
          fontWeight="700"
          letterSpacing="2"
          fill="#FFFFFF"
        >
          LA FIORE
        </text>
      )}
      {/*  Untitled, the flower is centred on the coat of arms */}
      <g fill="#FFFFFF" transform={withName ? undefined : "translate(0 -13)"}>
        <path d="M100 66C115 82 119 96 113 111C110 119 108 128 108 138H92C92 128 90 119 87 111C81 96 85 82 100 66Z" />
        <path d="M90 138C89 116 78 96 62 95C48 94 40 107 45 118C48 125 57 127 62 121C55 120 53 112 59 109C68 105 78 120 82 138Z" />
        <path d="M110 138C111 116 122 96 138 95C152 94 160 107 155 118C152 125 143 127 138 121C145 120 147 112 141 109C132 105 122 120 118 138Z" />
        <rect x="72" y="140" width="56" height="11" rx="5.5" />
        <path d="M92 153H108C108 164 105 174 100 183C95 174 92 164 92 153Z" />
        <path d="M87 153C86 165 78 174 66 171C70 167 74 161 75 153Z" />
        <path d="M113 153C114 165 122 174 134 171C130 167 126 161 125 153Z" />
      </g>
    </svg>
  )
}