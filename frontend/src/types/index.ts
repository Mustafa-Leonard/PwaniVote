// User & Authentication Types
export interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    id_number: string;
    phone_number: string;
    county: string;
    constituency: string;
    is_verified_iebc: boolean;
    is_active: boolean;
    is_staff: boolean;
    date_joined: string;
}

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
    id_number: string;
    phone_number: string;
    county: string;
    constituency: string;
}

export interface OTPVerification {
    email: string;
    otp_code: string;
}

// Election Types
export interface Election {
    id: number;
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    candidates?: Candidate[];
}

export interface Candidate {
    id: number;
    name: string;
    party_name: string;
    bio: string;
    photo: string | null;
    election: number;
    created_at: string;
}

// Voting Types
export interface VoteSubmission {
    election: number;
    candidate: number;
}

export interface Ballot {
    election: Election;
    candidate: Candidate;
    ballot_id: string;
    digital_signature: string;
    timestamp: string;
}

export interface Receipt {
    election: {
        id: number;
        title: string;
    };
    candidate: {
        id: number;
        name: string;
        party: string;
    };
    ballot_id: string;
    timestamp: string;
    digital_signature: string;
}

// Results Types
export interface CandidateResult {
    id: number;
    name: string;
    party: string;
    photo: string | null;
    votes: number;
    percentage: number;
    trend?: 'up' | 'down';
    incumbent?: boolean;
}

export interface ElectionResults {
    election: string;
    election_id: number;
    status: 'active' | 'completed';
    start_date: string;
    end_date: string;
    total_votes: number;
    total_registered: number;
    results: CandidateResult[];
    counties?: string[];
    urban_votes?: number;
    rural_votes?: number;
    early_votes?: number;
}

// Notification Types
export interface Notification {
    id: number;
    user: number;
    title: string;
    message: string;
    notification_type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS' | 'SYSTEM';
    is_read: boolean;
    is_sent: boolean;
    created_at: string;
}

// Audit Log Types
export interface AuditLog {
    id: number;
    user: number | null;
    action: string;
    resource: string;
    resource_id: string;
    ip_address: string;
    details: string;
    timestamp: string;
}

// Admin Types
export interface VoterListItem {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    id_number: string;
    county: string;
    is_verified_iebc: boolean;
    is_active: boolean;
}

// API Response Types
export interface ApiError {
    error: string;
    detail?: string;
    errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

// Form Types
export interface LoginFormData {
    email: string;
    password: string;
}

export interface OTPFormData {
    otp_code: string;
}

export interface VoteConfirmationFormData {
    confirmation: string;
}

// Store Types
export interface AuthState {
    user: User | null;
    tokens: AuthTokens | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (tokens: AuthTokens, user: User) => void;
    logout: () => void;
    updateUser: (user: User) => void;
    setLoading: (loading: boolean) => void;
}

// Query Keys
export const QUERY_KEYS = {
    user: ['user'] as const,
    elections: ['elections'] as const,
    election: (id: number) => ['election', id] as const,
    candidates: (electionId: number) => ['candidates', electionId] as const,
    results: (electionId: number) => ['results', electionId] as const,
    receipt: (electionId: number) => ['receipt', electionId] as const,
    notifications: ['notifications'] as const,
    voters: ['voters'] as const,
    auditLogs: ['auditLogs'] as const,
} as const;
