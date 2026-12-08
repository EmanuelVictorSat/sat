"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { brl, formatIsoDate } from "@/lib/format";
import { maskCpf, maskPhone } from "@/lib/masks";
import { TIPO_RENDA_LABELS } from "@/schemas/fields";
import type { Profile } from "@/types/models";
import { ProfileEditForm } from "./profile-edit-form";

type ProfileCardProps = {
	profile: Profile;
};

// Perfil do usuário: leitura (READ) e edição (UPDATE).
export function ProfileCard({ profile }: ProfileCardProps) {
	const [editing, setEditing] = useState(false);

	const rows: Array<[string, string]> = [
		["Nome", profile.nome],
		["CPF", maskCpf(profile.cpf)],
		["E-mail", profile.email],
		["Telefone", maskPhone(profile.telefone)],
		["Nascimento", formatIsoDate(profile.nascimento)],
		["Renda mensal", brl(profile.renda)],
		["Tipo de renda", TIPO_RENDA_LABELS[profile.tipo_renda]],
	];

	return (
		<Card
			title="Meu perfil"
			actions={
				editing ? null : (
					<Button variant="outline" onClick={() => setEditing(true)}>
						Editar
					</Button>
				)
			}
		>
			{editing ? (
				<ProfileEditForm profile={profile} onDone={() => setEditing(false)} />
			) : (
				<dl className="grid gap-4 sm:grid-cols-2">
					{rows.map(([label, value]) => (
						<div key={label}>
							<dt className="text-xs uppercase tracking-wider text-cinza">
								{label}
							</dt>
							<dd className="mt-1 break-words">{value}</dd>
						</div>
					))}
				</dl>
			)}
		</Card>
	);
}
