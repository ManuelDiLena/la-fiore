import { Menu } from "lucide-react"
import { Outlet } from "react-router"
import { FioreShield } from "@/components/FioreShield"
import { Sidebar } from "@/components/layout/Sidebar"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useUiStore } from "@/stores/ui-store"

export function AppLayout() {
  const openMenu = useUiStore((state) => state.openMenu)
  const setOpenMenu = useUiStore((state) => state.setOpenMenu)

  return (
    <div className="min-h-svh">
      {/* Desktop: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:block">
        <Sidebar />
      </aside>

      {/* Mobile: top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-sidebar-border bg-sidebar px-3 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Abrir menú"
          onClick={() => setOpenMenu(true)}
        >
          <Menu className="size-6" />
        </Button>
        <FioreShield className="w-8" withName={false} />
        <span className="font-bold">La Fiore</span>
      </header>

      {/* Mobile: drop-down menu */}
      <Sheet open={openMenu} onOpenChange={setOpenMenu}>
        <SheetContent
          side="left"
          className="w-72 gap-0 bg-sidebar p-0 text-sidebar-foreground data-[side=left]:w-72"
        >
          <SheetTitle className="sr-only">Menú</SheetTitle>
          <SheetDescription className="sr-only">
            Navegación principal
          </SheetDescription>
          <Sidebar onNavigate={() => setOpenMenu(false)} />
        </SheetContent>
      </Sheet>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}