export interface Company {
    id: string;

    code: string;
    legalName: string;
    tradeName: string | null;
    taxId: string | null;

    email: string | null;
    phone: string | null;
    address: string | null;

    isActive: boolean;

    createdAt: string;
    updatedAt: string;
}

export interface CompanyPayload {
    code: string;
    legalName: string;

    tradeName?: string | null;
    taxId?: string | null;

    email?: string | null;
    phone?: string | null;
    address?: string | null;
}

export interface PaginatedCompanies {
    data: Company[];
    total: number;
    page: number;
    limit: number;
}
