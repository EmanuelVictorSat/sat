import { parseDecimal } from "@/lib/format";
import { onlyDigits } from "@/lib/masks";
import { createClient } from "@/lib/supabase/client";
import type { ProfileInput } from "@/schemas/profile";
import type { Profile } from "@/types/models";
import { ServiceError } from "./errors";

// READ: a RLS garante que só o próprio perfil é retornado.
export async function getProfile(userId: string): Promise<Profile> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from("profiles")
		.select("*")
		.eq("id", userId)
		.single();

	if (error) {
		console.error("[profile] select falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível carregar seu perfil.");
	}

	return data as Profile;
}

// UPDATE: o banco só libera nome, telefone, renda e tipo_renda.
export async function updateProfile(
	userId: string,
	input: ProfileInput,
): Promise<Profile> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from("profiles")
		.update({
			nome: input.nome.trim(),
			telefone: onlyDigits(input.telefone),
			renda: parseDecimal(input.renda),
			tipo_renda: input.tipoRenda,
		})
		.eq("id", userId)
		.select()
		.single();

	if (error) {
		console.error("[profile] update falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível salvar as alterações.");
	}

	return data as Profile;
}
