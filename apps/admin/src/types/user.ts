export interface User {
    id: string;

    email: string;
    username: string | null;

    isActive: boolean;

    emailVerifiedAt: string | null;
    lastLoginAt: string | null;

    createdAt: string;
    updatedAt: string;
}

export interface CreateUserPayload {
    email: string;
    username?: string | null;
    password: string;
}

export interface UpdateUserPayload {
    email?: string;
    username?: string | null;
}

export interface UserFormPayload {
    email: string;
    username?: string | null;
    password?: string;
}

export interface ChangeUserPasswordPayload {
    password: string;
}

export interface PaginatedUsers {
    data: User[];
    total: number;
    page: number;
    limit: number;
}
