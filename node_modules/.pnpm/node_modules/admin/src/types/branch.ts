import type { Company } from './company';

export interface Branch {
    id: string;

    companyId: string;
    company?: Company;

    code: string;
    name: string;

    address: string | null;
    phone: string | null;
    email: string | null;

    isActive: boolean;

    createdAt: string;
    updatedAt: string;
}

export interface BranchPayload {
    companyId: string;

    code: string;
    name: string;

    address?: string | null;
    phone?: string | null;
    email?: string | null;
}

export interface PaginatedBranches {
    data: Branch[];
    total: number;
    page: number;
    limit: number;
}
