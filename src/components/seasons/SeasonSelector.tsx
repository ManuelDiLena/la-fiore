import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Props = {
  seasons: { id: string; name: string; current: boolean }[]
  selection: string | null
  onChange: (id: string | null) => void
}

export function SeasonSelector({ seasons, selection, onChange }: Props) {
  if (seasons.length < 2) return null

  const current = seasons.find((s) => s.current)
  const value = selection ?? current?.id ?? seasons[0]?.id ?? ""

  return (
    <Select value={value} onValueChange={(id) => onChange(id === current?.id ? null : id)}>
      <SelectTrigger aria-label="Temporada" className="w-64 max-w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {seasons.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.name}
            {s.current ? " (current)" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}