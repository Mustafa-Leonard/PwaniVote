import { z } from 'zod';

// ============================================================================
// Authentication Schemas
// ============================================================================

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
    password_confirm: z
        .string()
        .min(1, 'Please confirm your password'),
    first_name: z
        .string()
        .min(1, 'First name is required')
        .min(2, 'First name must be at least 2 characters'),
    last_name: z
        .string()
        .min(1, 'Last name is required')
        .min(2, 'Last name must be at least 2 characters'),
    id_number: z
        .string()
        .min(1, 'ID number is required')
        .regex(/^\d{8}$/, 'ID number must be exactly 8 digits'),
    phone_number: z
        .string()
        .min(1, 'Phone number is required')
        .regex(/^(\+254|0)[17]\d{8}$/, 'Invalid Kenyan phone number'),
    county: z
        .string()
        .min(1, 'County is required'),
    constituency: z
        .string()
        .min(1, 'Constituency is required'),
}).refine((data) => data.password === data.password_confirm, {
    message: "Passwords don't match",
    path: ['password_confirm'],
});

export const otpSchema = z.object({
    otp_code: z
        .string()
        .min(1, 'OTP code is required')
        .regex(/^\d{6}$/, 'OTP must be exactly 6 digits'),
});

export const sendOTPSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),
});

// ============================================================================
// Voting Schemas
// ============================================================================

export const voteConfirmationSchema = z.object({
    confirmation: z
        .string()
        .min(1, 'Confirmation is required')
        .refine((val) => val.toUpperCase() === 'CONFIRM', {
            message: 'Please type CONFIRM in uppercase',
        }),
});

export const voteSubmissionSchema = z.object({
    election: z
        .number()
        .int()
        .positive('Election ID must be a positive number'),
    candidate: z
        .number()
        .int()
        .positive('Candidate ID must be a positive number'),
});

// ============================================================================
// Admin Schemas
// ============================================================================

export const csvImportSchema = z.object({
    file: z
        .instanceof(File)
        .refine((file) => file.size <= 5 * 1024 * 1024, 'File size must be less than 5MB')
        .refine((file) => file.type === 'text/csv', 'File must be a CSV'),
});

export const voterFilterSchema = z.object({
    search: z.string().optional(),
    county: z.string().optional(),
    is_verified: z.enum(['all', 'verified', 'unverified']).optional(),
    is_active: z.enum(['all', 'active', 'inactive']).optional(),
});

// ============================================================================
// Election Schemas
// ============================================================================

export const electionCreateSchema = z.object({
    title: z
        .string()
        .min(1, 'Title is required')
        .min(5, 'Title must be at least 5 characters')
        .max(200, 'Title must be less than 200 characters'),
    description: z
        .string()
        .min(1, 'Description is required')
        .min(20, 'Description must be at least 20 characters'),
    start_date: z
        .string()
        .min(1, 'Start date is required')
        .refine((date) => new Date(date) > new Date(), {
            message: 'Start date must be in the future',
        }),
    end_date: z
        .string()
        .min(1, 'End date is required'),
}).refine((data) => new Date(data.end_date) > new Date(data.start_date), {
    message: 'End date must be after start date',
    path: ['end_date'],
});

export const candidateCreateSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .min(3, 'Name must be at least 3 characters')
        .max(100, 'Name must be less than 100 characters'),
    party_name: z
        .string()
        .min(1, 'Party name is required')
        .min(2, 'Party name must be at least 2 characters')
        .max(100, 'Party name must be less than 100 characters'),
    bio: z
        .string()
        .min(1, 'Bio is required')
        .min(50, 'Bio must be at least 50 characters')
        .max(1000, 'Bio must be less than 1000 characters'),
    photo: z
        .instanceof(File)
        .refine((file) => file.size <= 2 * 1024 * 1024, 'Photo size must be less than 2MB')
        .refine(
            (file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
            'Photo must be JPEG, PNG, or WebP'
        )
        .optional(),
});

// ============================================================================
// Type Exports
// ============================================================================

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type OTPFormData = z.infer<typeof otpSchema>;
export type SendOTPFormData = z.infer<typeof sendOTPSchema>;
export type VoteConfirmationFormData = z.infer<typeof voteConfirmationSchema>;
export type VoteSubmissionFormData = z.infer<typeof voteSubmissionSchema>;
export type CSVImportFormData = z.infer<typeof csvImportSchema>;
export type VoterFilterFormData = z.infer<typeof voterFilterSchema>;
export type ElectionCreateFormData = z.infer<typeof electionCreateSchema>;
export type CandidateCreateFormData = z.infer<typeof candidateCreateSchema>;
