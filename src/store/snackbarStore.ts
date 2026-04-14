import { create } from "zustand";

export type SnackbarVariant = "success" | "error" | "info" | "warning";

interface SnackbarState {
  visible: boolean;
  message: string;
  variant: SnackbarVariant;
  duration: number;
  show: (message: string, variant?: SnackbarVariant, duration?: number) => void;
  hide: () => void;
}

export const useSnackbarStore = create<SnackbarState>((set) => ({
  visible: false,
  message: "",
  variant: "info",
  duration: 3000,

  show: (message, variant = "info", duration = 3000) =>
    set({ visible: true, message, variant, duration }),

  hide: () => set({ visible: false }),
}));

export const snackbar = {
  success: (message: string, duration?: number) =>
    useSnackbarStore.getState().show(message, "success", duration),
  error: (message: string, duration?: number) =>
    useSnackbarStore.getState().show(message, "error", duration ?? 4000),
  info: (message: string, duration?: number) =>
    useSnackbarStore.getState().show(message, "info", duration),
  warning: (message: string, duration?: number) =>
    useSnackbarStore.getState().show(message, "warning", duration),
};
