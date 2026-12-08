"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/services/auth.service";
import { toast } from "@/stores/toast-store";

export function LogoutButton() {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function handleLogout() {
		setPending(true);
		try {
			await signOut();
		} finally {
			setPending(false);
		}

		toast.info("Você saiu da sua conta.");
		router.push("/");
		router.refresh();
	}

	return (
		<Button variant="outline" onClick={handleLogout} disabled={pending}>
			Sair
		</Button>
	);
}
