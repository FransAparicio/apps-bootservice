export type PersonType = 'NATURAL' | 'LEGAL';

export type DocumentType =
    | 'CI'
    | 'NIT'
    | 'PASSPORT'
    | 'OTHER';

export interface Person {
    id: string;

    personType: PersonType;

    firstName: string | null;
    lastName: string | null;
    businessName: string | null;

    documentType: DocumentType | null;
    documentNumber: string | null;

    email: string | null;
    phone: string | null;
    address: string | null;

    isActive: boolean;

    createdAt: string;
    updatedAt: string;
}

export interface PersonPayload {
    personType: PersonType;

    firstName?: string;
    lastName?: string;
    businessName?: string;

    documentType?: DocumentType;
    documentNumber?: string;

    email?: string;
    phone?: string;
    address?: string;
}

export interface PaginatedPersons {
    data: Person[];
    total: number;
    page: number;
    limit: number;
}