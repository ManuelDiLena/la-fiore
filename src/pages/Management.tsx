import { Link } from "react-router"
import { Trash2, UserPlus } from "lucide-react"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { availableRoles } from "@/config/roles"
import {
  createMember,
  deleteMember,
  getMembers,
  updateMember,
  errorMessage,
  type AdminMember,
} from "@/lib/members"
import { useAuthStore, type Role } from "@/stores/auth-store"

type Execute = (action: () => Promise<string | null>) => Promise<boolean>

type RowProps = {
  member: AdminMember
  itsMe: boolean
  taken: boolean
  execute: Execute
}

function MemberRow({ member, itsMe, taken, execute }: RowProps) {
  const blocked = taken || itsMe

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{member.email}</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {itsMe && <Badge variant="secondary">Tú</Badge>}
          <Badge variant="outline">
            {member.user_id ? "Ya ha entrado" : "Aún no ha entrado"}
          </Badge>
          {!member.active && <Badge variant="outline">Desactivado</Badge>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Select
          value={member.role}
          disabled={blocked}
          onValueChange={(value) =>
            void execute(() =>
              updateMember(member.id, { role: value as Role }),
            )
          }
        >
          <SelectTrigger
            className="w-full sm:w-36"
            aria-label={`Rol de ${member.email}`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableRoles.map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Switch
          checked={member.active}
          disabled={blocked}
          aria-label={`Acceso activo de ${member.email}`}
          onCheckedChange={(active) =>
            void execute(() => updateMember(member.id, { active }))
          }
        />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className="cursor-pointer"
              variant="ghost"
              size="icon"
              disabled={blocked}
              aria-label={`Eliminar el acceso de ${member.email}`}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar este acceso?</AlertDialogTitle>
              <AlertDialogDescription>
                {member.email} dejará de poder ver los datos del equipo. Su
                ficha de jugador, si existe, no se borra.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => void execute(() => deleteMember(member.id))}
              >
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  )
}

export function Management() {
  const myId = useAuthStore((state) => state.member?.id)
  const [members, setMembers] = useState<AdminMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [taken, setTaken] = useState(false)
  const [email, setEmail] = useState("")
  const [newRole, setNewRole] = useState<Role>("jugador")

  const reload = useCallback(async () => {
    const { data, error } = await getMembers()
    if (error) setError(errorMessage(error))
    else setMembers(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    const loadMembers = async () => {
      const { data, error } = await getMembers()
      if (!active) return
      if (error) {
        setError(errorMessage(error))
      } else {
        setError(null)
        setMembers(data)
      }
      setLoading(false)
    }
    void loadMembers()
    return () => {
      active = false
    }
  }, [])

  const execute: Execute = async (action) => {
    setTaken(true)
    setError(null)
    const message = await action()
    if (message) setError(message)
    await reload()
    setTaken(false)
    return message === null
  }

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const emailAddress = email.trim().toLowerCase()
    if (!emailAddress) return
    const ok = await execute(() => createMember(emailAddress, newRole))
    if (ok) setEmail("")
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Administración</h1>
        <p className="text-muted-foreground">Gestión del equipo y permisos</p>
      </div>

      <Button asChild variant="outline" className="self-start cursor-pointer">
        <Link to="/administracion/temporadas">Gestionar temporadas</Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Añadir acceso</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="email-nuevo">Correo de Google</Label>
              <Input
                id="email-nuevo"
                type="email"
                required
                autoComplete="off"
                placeholder="jugador@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2 sm:w-40">
              <Label htmlFor="rol-nuevo">Rol</Label>
              <Select
                value={newRole}
                onValueChange={(value) => setNewRole(value as Role)}
              >
                <SelectTrigger id="rol-nuevo" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="cursor-pointer" type="submit" disabled={taken}>
              <UserPlus aria-hidden="true" />
              Añadir
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Accesos ({members.length})</CardTitle>
          <p className="text-sm text-muted-foreground">
            Cuando alguien entra con Google usando uno de estos correos, su
            cuenta se vincula sola. No puedes modificar tu propio acceso.
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p role="status" className="py-4 text-muted-foreground">
              Cargando...
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {members.map((member) => (
                <MemberRow
                  key={member.id}
                  member={member}
                  itsMe={member.id === myId}
                  taken={taken}
                  execute={execute}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}