import { defineStore } from 'pinia';
import { ref } from 'vue';

import api from '../services/api';
import { getApiErrorMessage } from '../services/errors';

import type {
    Company,
    CompanyPayload,
    PaginatedCompanies,
} from '../types/company';
import type { Branch, PaginatedBranches } from '../types/branch';

export const useCompaniesStore = defineStore('companies', () => {
    const companies = ref<Company[]>([]);
    const total = ref(0);

    const page = ref(1);
    const limit = ref(5);

    const search = ref('');
    const isActive = ref<boolean | ''>('');

    const loading = ref(false);
    const error = ref('');

    // Listado completo para selects (empresas activas e inactivas)
    const options = ref<Company[]>([]);
    const loadingOptions = ref(false);

    // LISTAR EMPRESAS
    async function fetchCompanies(): Promise<void> {
        loading.value = true;
        error.value = '';

        try {
            const params: Record<string, string | number | boolean> = {
                page: page.value,
                limit: limit.value,
            };

            if (search.value.trim()) {
                params.search = search.value.trim();
            }

            if (isActive.value !== '') {
                params.isActive = isActive.value;
            }

            const response = await api.get<PaginatedCompanies>('/companies', {
                params,
            });

            companies.value = response.data.data;
            total.value = response.data.total;
        } catch (exception) {
            error.value = getApiErrorMessage(exception);
            throw exception;
        } finally {
            loading.value = false;
        }
    }

    // OPCIONES PARA SELECTS
    async function fetchOptions(): Promise<void> {
        loadingOptions.value = true;

        try {
            const response = await api.get<PaginatedCompanies>('/companies', {
                params: {
                    page: 1,
                    limit: 100,
                },
            });

            options.value = response.data.data;
        } catch {
            options.value = [];
        } finally {
            loadingOptions.value = false;
        }
    }

    // OBTENER DETALLE
    async function getCompany(id: string): Promise<Company> {
        const response = await api.get<Company>(`/companies/${id}`);

        return response.data;
    }

    // SUCURSALES DE LA EMPRESA (PARA LA FICHA DE DETALLE)
    async function getCompanyBranches(
        id: string,
        limit = 50,
    ): Promise<Branch[]> {
        const response = await api.get<PaginatedBranches>('/branches', {
            params: {
                companyId: id,
                page: 1,
                limit,
            },
        });

        return response.data.data;
    }

    // REGISTRAR EMPRESA
    async function createCompany(payload: CompanyPayload): Promise<Company> {
        const response = await api.post<Company>('/companies', payload);

        page.value = 1;

        await Promise.all([fetchCompanies(), fetchOptions()]);

        return response.data;
    }

    // MODIFICAR EMPRESA
    async function updateCompany(
        id: string,
        payload: CompanyPayload,
    ): Promise<Company> {
        const response = await api.put<Company>(`/companies/${id}`, payload);

        await Promise.all([fetchCompanies(), fetchOptions()]);

        return response.data;
    }

    // DESACTIVAR EMPRESA
    async function deactivateCompany(id: string): Promise<Company> {
        const response = await api.patch<Company>(
            `/companies/${id}/deactivate`,
        );

        await fetchCompanies();

        if (companies.value.length === 0 && page.value > 1) {
            page.value -= 1;
            await fetchCompanies();
        }

        await fetchOptions();

        return response.data;
    }

    // REACTIVAR EMPRESA
    async function activateCompany(id: string): Promise<Company> {
        const response = await api.patch<Company>(`/companies/${id}/activate`);

        await Promise.all([fetchCompanies(), fetchOptions()]);

        return response.data;
    }

    return {
        companies,
        total,
        page,
        limit,
        search,
        isActive,
        loading,
        error,
        options,
        loadingOptions,

        fetchCompanies,
        fetchOptions,
        getCompany,
        getCompanyBranches,
        createCompany,
        updateCompany,
        deactivateCompany,
        activateCompany,
    };
});
