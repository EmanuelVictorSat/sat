import { z } from "zod";
import { nomeField, rendaField, telefoneField, tipoRendaField } from "./fields";

// Campos que o usuário pode editar (o banco só libera UPDATE nestas colunas).
export const profileSchema = z.object({
	nome: nomeField,
	telefone: telefoneField,
	renda: rendaField,
	tipoRenda: tipoRendaField,
});

export type ProfileInput = z.infer<typeof profileSchema>;
