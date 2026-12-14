import { create } from "zustand"

type UiState = {
  openMenu: boolean
  setOpenMenu: (open: boolean) => void
}

export const useUiStore = create<UiState>()((set) => ({
  openMenu: false,
  setOpenMenu: (open) => set({ openMenu: open }),
}))