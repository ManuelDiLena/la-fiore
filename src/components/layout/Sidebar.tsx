import { NavLink } from "react-router"
import { FioreShield } from "@/components/FioreShield"
import { UserPanel } from "@/components/layout/UserPanel"
import { navItems } from "@/config/navigation"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"

type SidebarProps = {
  onNavigate?: () => void
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const role = useAuthStore((state) => state.member?.role)
  const items = navItems.filter(
    (item) => !item.roles || (role !== undefined && item.roles.includes(role)),
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-sidebar-border p-4">
        <FioreShield className="w-11 shrink-0" withName={false} decorative />
        <div>
          <p className="text-lg leading-tight font-bold">La Fiore</p>
          <p className="text-xs text-lavanda">Fútbol 7</p>
        </div>
      </div>

      <nav aria-label="Principal" className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-1">
          {items.map(({ path, label, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                end={path === "/"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <UserPanel onNavigate={onNavigate} />
    </div>
  )
}