import { Route, Routes } from "react-router"
import { AppLayout } from "@/components/layout/AppLayout"
import { navItems } from "@/config/navigation"
import { Dashboard } from "@/pages/Dashboard"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { TemporaryPage } from "@/pages/TemporaryPage"

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {navItems
          .filter((item) => item.path !== "/")
          .map((item) => (
            <Route
              key={item.path}
              path={item.path}
              element={<TemporaryPage item={item} />}
            />
          ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}