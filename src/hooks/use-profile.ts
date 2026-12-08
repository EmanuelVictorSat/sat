"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import type { ProfileInput } from "@/schemas/profile";
import { getProfile, updateProfile } from "@/services/profile.service";

export const profileKey = (userId?: string) => ["profile", userId] as const;

export function useProfile() {
	const { user } = useAuth();
	const userId = user?.id;

	return useQuery({
		queryKey: profileKey(userId),
		queryFn: () => {
			if (!userId) throw new Error("Sem sessão.");
			return getProfile(userId);
		},
		enabled: Boolean(userId),
	});
}

export function useUpdateProfile() {
	const { user } = useAuth();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ProfileInput) => {
			if (!user) throw new Error("Sem sessão.");
			return updateProfile(user.id, input);
		},
		// Já grava o perfil novo no cache: a tela atualiza sem nova consulta.
		onSuccess: (profile) => {
			queryClient.setQueryData(profileKey(profile.id), profile);
		},
	});
}
