"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { useUpdateProfile } from "@/hooks/use-profile";
import { maskPhone } from "@/lib/masks";
import { TIPO_RENDA_LABELS, TIPOS_RENDA } from "@/schemas/fields";
import { type ProfileInput, profileSchema } from "@/schemas/profile";
import { errorMessage } from "@/services/errors";
import { toast } from "@/stores/toast-store";
import type { Profile } from "@/types/models";

type ProfileEditFormProps = {
	profile: Profile;
	onDone: () => void;
};

export function ProfileEditForm({ profile, onDone }: ProfileEditFormProps) {
	const updateProfile = useUpdateProfile();
	const [erro, setErro] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ProfileInput>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			nome: profile.nome,
			telefone: maskPhone(profile.telefone),
			renda: String(profile.renda).replace(".", ","),
			tipoRenda: profile.tipo_renda,
		},
	});

	async function onSubmit(values: ProfileInput) {
		setErro(null);

		try {
			await updateProfile.mutateAsync(values);
			toast.success("Perfil atualizado.");
			onDone();
		} catch (error) {
			setErro(errorMessage(error, "Não foi possível salvar as alterações."));
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="flex flex-col gap-5"
		>
			<div className="grid gap-5 sm:grid-cols-2">
				<TextField
					fieldClassName="sm:col-span-2"
					label="Nome completo"
					type="text"
					autoComplete="name"
					error={errors.nome?.message}
					{...register("nome")}
				/>

				<TextField
					label="Telefone"
					type="tel"
					inputMode="tel"
					maxLength={15}
					error={errors.telefone?.message}
					{...register("telefone", {
						onChange: (event) => {
							event.target.value = maskPhone(event.target.value);
						},
					})}
				/>

				<TextField
					label="Renda mensal (R$)"
					type="text"
					inputMode="decimal"
					error={errors.renda?.message}
					{...register("renda")}
				/>

				<SelectField
					fieldClassName="sm:col-span-2"
					label="Tipo de renda"
					error={errors.tipoRenda?.message}
					{...register("tipoRenda")}
				>
					{TIPOS_RENDA.map((tipo) => (
						<option key={tipo} value={tipo}>
							{TIPO_RENDA_LABELS[tipo]}
						</option>
					))}
				</SelectField>
			</div>

			<p className="text-xs text-cinza">
				CPF, e-mail e data de nascimento não podem ser alterados.
			</p>

			<FormAlert message={erro} />

			<div className="flex flex-wrap gap-3">
				<Button type="submit" disabled={updateProfile.isPending}>
					{updateProfile.isPending ? "Salvando..." : "Salvar"}
				</Button>
				<Button variant="outline" onClick={onDone}>
					Cancelar
				</Button>
			</div>
		</form>
	);
}
