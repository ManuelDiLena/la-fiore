import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updatePlayer, type Player } from "@/lib/players"

type Props = {
  player: Player
  onClose: () => void
  onSave: () => void
}

function NicknameForm({ player, onClose, onSave }: Props) {
  const [nickname, setNickname] = useState(player.nickname ?? "")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const message = await updatePlayer(player.id, {
      nickname: nickname.trim() || null,
    })
    setLoading(false)
    if (message) setError(message)
    else onSave()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Mi apodo</DialogTitle>
        <DialogDescription>
          Es lo único que puedes cambiar de tu ficha. El resto lo gestionan el
          capitán y el admin.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="mi-nickname">Apodo</Label>
        <Input
          id="mi-nickname"
          maxLength={30}
          autoComplete="off"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button className="cursor-pointer" type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="cursor-pointer" type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function NicknameModal(props: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="sm:max-w-sm">
        <NicknameForm {...props} />
      </DialogContent>
    </Dialog>
  )
}