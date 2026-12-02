import {
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  Trophy,
  Users,
  Volleyball,
  type LucideIcon,
} from "lucide-react"
import type { Role } from "@/stores/auth-store"

export type NavItem = {
  path: string
  label: string
  description: string
  icon: LucideIcon
  roles?: Role[] 
}

export const navItems: NavItem[] = [
  {
    path: "/",
    label: "Dashboard",
    description: "Resumen de la temporada",
    icon: LayoutDashboard,
  },
  {
    path: "/calendario",
    label: "Calendario",
    description: "Partidos próximos y disputados",
    icon: CalendarDays,
  },
  {
    path: "/clasificacion",
    label: "Clasificación",
    description: "La tabla de la liga",
    icon: Trophy,
  },
  {
    path: "/plantilla",
    label: "Plantilla",
    description: "Jugadores, dorsales y posiciones",
    icon: Users,
  },
  {
    path: "/estadisticas",
    label: "Estadísticas",
    description: "Rendimiento y rankings",
    icon: ChartColumn,
  },
  {
    path: "/convocatorias",
    label: "Convocatorias",
    description: "Disponibilidad y asistencia",
    icon: ClipboardCheck,
  },
  {
    path: "/partidos",
    label: "Partidos",
    description: "Resultados y detalles",
    icon: Volleyball,
  },
  {
    path: "/administracion",
    label: "Administración",
    description: "Gestión del equipo y permisos",
    icon: Settings,
    roles: ["admin"],
  },
]