import { useMutation, useQuery, useQueryClient, type UseMutationOptions, type UseQueryOptions } from '@tanstack/react-query';
import apiClient from './client';
import type {
    User,
    AuthTokens,
    LoginCredentials,
    RegisterData,
    OTPVerification,
    Election,
    Candidate,
    VoteSubmission,
    Ballot,
    Receipt,
    ElectionResults,
    Notification,
    VoterListItem,
    ApiError,
} from '@/types';
import { QUERY_KEYS } from '@/types';
import { useAuthStore } from '@/store/authStore';

// ============================================================================
// Authentication API
// ============================================================================

export const authApi = {
    login: async (credentials: LoginCredentials): Promise<{ tokens: AuthTokens; user: User }> => {
        const { data: tokens } = await apiClient.post<AuthTokens>('/accounts/token/', credentials);
        const { data: user } = await apiClient.get<User>('/accounts/profile/');
        return { tokens, user };
    },

    register: async (data: RegisterData): Promise<User> => {
        const { data: user } = await apiClient.post<User>('/accounts/register/', data);
        return user;
    },

    sendOTP: async (email: string): Promise<{ message: string }> => {
        const { data } = await apiClient.post('/accounts/send-otp/', { email });
        return data;
    },

    verifyOTP: async (data: OTPVerification): Promise<{ message: string }> => {
        const { data: response } = await apiClient.post('/accounts/verify-otp/', data);
        return response;
    },

    refreshToken: async (refresh: string): Promise<AuthTokens> => {
        const { data } = await apiClient.post<AuthTokens>('/accounts/token/refresh/', { refresh });
        return data;
    },

    logout: async (refresh: string): Promise<void> => {
        await apiClient.post('/accounts/token/blacklist/', { refresh });
    },

    getProfile: async (): Promise<User> => {
        const { data } = await apiClient.get<User>('/accounts/profile/');
        return data;
    },
};

// ============================================================================
// Authentication Hooks
// ============================================================================

export const useLogin = (options?: UseMutationOptions<{ tokens: AuthTokens; user: User }, ApiError, LoginCredentials>) => {
    const { login } = useAuthStore();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: ({ tokens, user }) => {
            login(tokens, user);
            queryClient.setQueryData(QUERY_KEYS.user, user);
        },
        ...options,
    });
};

export const useRegister = (options?: UseMutationOptions<User, ApiError, RegisterData>) => {
    return useMutation({
        mutationFn: authApi.register,
        ...options,
    });
};

export const useSendOTP = (options?: UseMutationOptions<{ message: string }, ApiError, string>) => {
    return useMutation({
        mutationFn: authApi.sendOTP,
        ...options,
    });
};

export const useVerifyOTP = (options?: UseMutationOptions<{ message: string }, ApiError, OTPVerification>) => {
    return useMutation({
        mutationFn: authApi.verifyOTP,
        ...options,
    });
};

export const useLogout = () => {
    const { logout, tokens } = useAuthStore();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => authApi.logout(tokens?.refresh || ''),
        onSuccess: () => {
            logout();
            queryClient.clear();
        },
    });
};

export const useProfile = (options?: UseQueryOptions<User, ApiError>) => {
    const { isAuthenticated } = useAuthStore();

    return useQuery({
        queryKey: QUERY_KEYS.user,
        queryFn: authApi.getProfile,
        enabled: isAuthenticated,
        ...options,
    });
};

// ============================================================================
// Elections API
// ============================================================================

export const electionsApi = {
    getAll: async (): Promise<Election[]> => {
        const { data } = await apiClient.get<Election[]>('/elections/');
        return data;
    },

    getById: async (id: number): Promise<Election> => {
        const { data } = await apiClient.get<Election>(`/elections/${id}/`);
        return data;
    },

    getCandidates: async (electionId: number): Promise<Candidate[]> => {
        const { data } = await apiClient.get<Candidate[]>(`/elections/${electionId}/candidates/`);
        return data;
    },
};

// ============================================================================
// Elections Hooks
// ============================================================================

export const useElections = (options?: UseQueryOptions<Election[], ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.elections,
        queryFn: electionsApi.getAll,
        staleTime: 5 * 60 * 1000, // 5 minutes
        ...options,
    });
};

export const useElection = (id: number, options?: UseQueryOptions<Election, ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.election(id),
        queryFn: () => electionsApi.getById(id),
        enabled: !!id,
        ...options,
    });
};

export const useCandidates = (electionId: number, options?: UseQueryOptions<Candidate[], ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.candidates(electionId),
        queryFn: () => electionsApi.getCandidates(electionId),
        enabled: !!electionId,
        ...options,
    });
};

// ============================================================================
// Voting API
// ============================================================================

export const votingApi = {
    castVote: async (vote: VoteSubmission): Promise<Ballot> => {
        const { data } = await apiClient.post<Ballot>('/ballots/cast/', vote);
        return data;
    },

    getReceipt: async (electionId: number): Promise<Receipt> => {
        const { data } = await apiClient.get<Receipt>(`/ballots/receipt/${electionId}/`);
        return data;
    },
};

// ============================================================================
// Voting Hooks
// ============================================================================

export const useCastVote = (options?: UseMutationOptions<Ballot, ApiError, VoteSubmission>) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: votingApi.castVote,
        onSuccess: (data) => {
            // Invalidate results to refresh vote counts
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.results(data.election.id) });
        },
        ...options,
    });
};

export const useReceipt = (electionId: number, options?: UseQueryOptions<Receipt, ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.receipt(electionId),
        queryFn: () => votingApi.getReceipt(electionId),
        enabled: !!electionId,
        retry: false, // Don't retry if receipt doesn't exist
        ...options,
    });
};

// ============================================================================
// Results API
// ============================================================================

export const resultsApi = {
    getResults: async (electionId: number): Promise<ElectionResults> => {
        const { data } = await apiClient.get<ElectionResults>(`/results/${electionId}/`);
        return data;
    },
};

// ============================================================================
// Results Hooks
// ============================================================================

export const useResults = (electionId: number, options?: UseQueryOptions<ElectionResults, ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.results(electionId),
        queryFn: () => resultsApi.getResults(electionId),
        enabled: !!electionId,
        refetchInterval: 30000, // Auto-refresh every 30 seconds
        ...options,
    });
};

// ============================================================================
// Notifications API
// ============================================================================

export const notificationsApi = {
    getAll: async (): Promise<Notification[]> => {
        const { data } = await apiClient.get<Notification[]>('/notifications/');
        return data;
    },

    markAsRead: async (id: number): Promise<Notification> => {
        const { data } = await apiClient.patch<Notification>(`/notifications/${id}/`, { is_read: true });
        return data;
    },
};

// ============================================================================
// Notifications Hooks
// ============================================================================

export const useNotifications = (options?: UseQueryOptions<Notification[], ApiError>) => {
    return useQuery({
        queryKey: QUERY_KEYS.notifications,
        queryFn: notificationsApi.getAll,
        refetchInterval: 60000, // Refresh every minute
        ...options,
    });
};

export const useMarkNotificationAsRead = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: notificationsApi.markAsRead,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
        },
    });
};

// ============================================================================
// Admin API
// ============================================================================

export const adminApi = {
    getVoters: async (): Promise<VoterListItem[]> => {
        const { data } = await apiClient.get<VoterListItem[]>('/accounts/admin/voters/');
        return data;
    },

    toggleVoterStatus: async (id: number, action: 'toggle_verify' | 'toggle_active'): Promise<VoterListItem> => {
        const { data } = await apiClient.post<VoterListItem>(`/accounts/admin/voters/${id}/toggle/`, { action });
        return data;
    },
};

// ============================================================================
// Admin Hooks
// ============================================================================

export const useVoters = (options?: UseQueryOptions<VoterListItem[], ApiError>) => {
    const { user } = useAuthStore();

    return useQuery({
        queryKey: QUERY_KEYS.voters,
        queryFn: adminApi.getVoters,
        enabled: user?.is_staff ?? false,
        ...options,
    });
};

export const useToggleVoterStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, action }: { id: number; action: 'toggle_verify' | 'toggle_active' }) =>
            adminApi.toggleVoterStatus(id, action),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.voters });
        },
    });
};
