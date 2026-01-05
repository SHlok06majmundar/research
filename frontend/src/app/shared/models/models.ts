export interface User {
    id?: number;
    username: string;
    email: string;
    role?: string;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    password: string;
    email: string;
}

export interface AuthResponse {
    token: string;
    username: string;
    email: string;
    role: string;
    message: string;
}

export interface ResearchProgram {
    id?: number;
    title: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    budget?: number;
    status?: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'SUSPENDED' | 'CANCELLED';
    attachmentPath?: string;
    attachmentName?: string;
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
    participantCount?: number;
}

export interface ResearchParticipant {
    id?: number;
    programId?: number;
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth?: string;
    enrollmentDate?: string;
    participantNumber?: string;
    status?: 'ENROLLED' | 'ACTIVE' | 'WITHDRAWN' | 'COMPLETED' | 'EXCLUDED';
    notes?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface AuditLog {
    id: number;
    entityType: string;
    entityId: number;
    entityData: string;
    deletedBy: string;
    deletedAt: string;
    reason?: string;
    createdAt: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp: string;
}
