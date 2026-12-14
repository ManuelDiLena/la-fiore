import { FioreShield } from "@/components/FioreShield"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function App() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <FioreShield className="w-40" />

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>La Fiore</CardTitle>
          <p className="text-sm text-muted-foreground">Prueba del tema</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Badge className="bg-victory text-black">Victoria</Badge>
            <Badge className="bg-draw text-black">Empate</Badge>
            <Badge className="bg-defeat text-black">Derrota</Badge>
          </div>
          <Button>Botón principal</Button>
          <Button variant="secondary">Botón lavanda</Button>
          <Button variant="outline">Botón secundario</Button>
          <div className="flex items-center gap-3">
            <FioreShield className="w-10" withName={false} />
            <span className="font-semibold text-lavanda">Versión pequeña</span>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}