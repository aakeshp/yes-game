import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";

export interface PlayerUser {
  id: string;
  googleId: string;
  email: string;
  displayName: string;
  createdAt: string;
  // Set by /api/player/me when this player is also a full or game admin
  isAdmin?: boolean;
}

export function usePlayerAuth() {
  const { data: playerUser, isLoading } = useQuery<PlayerUser | null>({
    queryKey: ["/api/player/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: () =>
      Promise.all([
        apiRequest("POST", "/api/player/logout"),
        apiRequest("POST", "/api/admin/logout").catch(() => {}),
      ]),
    onMutate: () => {
      queryClient.setQueryData(["/api/player/me"], null);
      queryClient.setQueryData(["/api/admin/me"], null);
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/player/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
    },
  });

  const renameMutation = useMutation({
    mutationFn: (displayName: string) =>
      apiRequest("PATCH", "/api/player/me", { displayName }),
    onSuccess: (data: any) => {
      queryClient.setQueryData(["/api/player/me"], data);
    },
  });

  const claimParticipants = async (items: { participantId: string; gameCode: string }[]) => {
    if (!playerUser || items.length === 0) return;
    try {
      await apiRequest("POST", "/api/player/claim-participants", items);
    } catch (_) {
      // Non-critical — best-effort linking
    }
  };

  return {
    playerUser: playerUser ?? null,
    isLoading,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
    rename: (name: string) => renameMutation.mutate(name),
    isRenaming: renameMutation.isPending,
    claimParticipants,
  };
}
