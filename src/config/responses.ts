import type { Response } from "@/lib/squadSelection"

export const responses: {
  value: Response
  button: string
  label: string
  className: string
}[] = [
  { value: "si", button: "Voy", label: "Va", className: "bg-victory text-black" },
  { value: "duda", button: "Duda", label: "Duda", className: "bg-draw text-black" },
  { value: "no", button: "No voy", label: "No va", className: "bg-defeat text-black" },
]