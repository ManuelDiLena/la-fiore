import type { NavItem } from "@/config/navigation"
import { Card, CardContent } from "@/components/ui/card"

export function ProvisionalPage({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{item.label}</h1>
        <p className="text-muted-foreground">{item.description}</p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Icon className="size-10 text-lavanda" aria-hidden="true" />
          <p className="font-medium">Sección en construcción</p>
        </CardContent>
      </Card>
    </section>
  )
}