import { create } from "zustand";

export type ToastVariant = "sucesso" | "erro" | "info";

export type Toast = {
	id: number;
	message: string;
	variant: ToastVariant;
};

type ToastState = {
	toasts: Toast[];
	show: (message: string, variant?: ToastVariant) => void;
	dismiss: (id: number) => void;
};

const DURATION_MS = 4000;
let nextId = 1;

// Estado global de notificações (Zustand). Qualquer componente pode disparar
// um aviso sem passar props nem envolver a árvore em mais um Provider; o
// <Toaster /> do layout é quem lê a lista e desenha na tela.
export const useToastStore = create<ToastState>((set, get) => ({
	toasts: [],
	show: (message, variant = "sucesso") => {
		const id = nextId++;
		set((state) => ({ toasts: [...state.toasts, { id, message, variant }] }));
		setTimeout(() => get().dismiss(id), DURATION_MS);
	},
	dismiss: (id) =>
		set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// Atalho para uso fora de componentes ou em callbacks.
export const toast = {
	success: (message: string) =>
		useToastStore.getState().show(message, "sucesso"),
	error: (message: string) => useToastStore.getState().show(message, "erro"),
	info: (message: string) => useToastStore.getState().show(message, "info"),
};
