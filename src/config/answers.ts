import type { Answer } from "@/lib/callUps"

export const answers: {
  value: Answer
  button: string
  label: string
  className: string
}[] = [
  { value: "si", button: "Voy", label: "Va", className: "bg-win text-black" },
  { value: "duda", button: "Duda", label: "Duda", className: "bg-draw text-black" },
  { value: "no", button: "No voy", label: "No va", className: "bg-lose text-black" },
]