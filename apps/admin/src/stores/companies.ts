import { defineStore } from 'pinia';
import { ref } from 'vue';

import api from '../services/api';
import { getApiErrorMessage } from '../services/errors';

import type {
    Company,
    CompanyPayload,
    PaginatedCompanies,
} from '../types/company';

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

    // REGISTRAR EMPRESA
    async function createCompany(payload: CompanyPayload): Promise<void> {
        await api.post('/companies', payload);

        page.value = 1;

        await Promise.all([fetchCompanies(), fetchOptions()]);
    }

    // MODIFICAR EMPRESA
    async function updateCompany(
        id: string,
        payload: CompanyPayload,
    ): Promise<void> {
        await api.put(`/companies/${id}`, payload);

        await Promise.all([fetchCompanies(), fetchOptions()]);
    }

    // DESACTIVAR EMPRESA
    async function deleteCompany(id: string): Promise<void> {
        await api.delete(`/companies/${id}`);

        await fetchCompanies();

        if (companies.value.length === 0 && page.value > 1) {
            page.value -= 1;
            await fetchCompanies();
        }

        await fetchOptions();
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
        createCompany,
        updateCompany,
        deleteCompany,
    };
});
