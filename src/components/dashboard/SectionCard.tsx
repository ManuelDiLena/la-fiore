import type { ReactNode } from "react"
import { Link } from "react-router"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SectionCardProps = {
  title: string
  to: string
  linkLabel: string
  className?: string
  children: ReactNode
}

export function SectionCard({
  title,
  to,
  linkLabel,
  className,
  children,
}: SectionCardProps) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>{title}</CardTitle>
        <Link to={to} className="text-sm text-lavanda hover:underline">
          {linkLabel}
        </Link>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}