import { defineStore } from 'pinia';
import { ref } from 'vue';

import api from '../services/api';
import { getApiErrorMessage } from '../services/errors';

import type {
    Branch,
    BranchPayload,
    PaginatedBranches,
} from '../types/branch';

export const useBranchesStore = defineStore('branches', () => {
    const branches = ref<Branch[]>([]);
    const total = ref(0);

    const page = ref(1);
    const limit = ref(5);

    const search = ref('');
    const companyId = ref('');
    const isActive = ref<boolean | ''>('');

    const loading = ref(false);
    const error = ref('');

    // LISTAR SUCURSALES
    async function fetchBranches(): Promise<void> {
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

            if (companyId.value) {
                params.companyId = companyId.value;
            }

            if (isActive.value !== '') {
                params.isActive = isActive.value;
            }

            const response = await api.get<PaginatedBranches>('/branches', {
                params,
            });

            branches.value = response.data.data;
            total.value = response.data.total;
        } catch (exception) {
            error.value = getApiErrorMessage(exception);
            throw exception;
        } finally {
            loading.value = false;
        }
    }

    // OBTENER DETALLE
    async function getBranch(id: string): Promise<Branch> {
        const response = await api.get<Branch>(`/branches/${id}`);

        return response.data;
    }

    // REGISTRAR SUCURSAL
    async function createBranch(payload: BranchPayload): Promise<Branch> {
        const response = await api.post<Branch>('/branches', payload);

        page.value = 1;

        await fetchBranches();

        return response.data;
    }

    // MODIFICAR SUCURSAL
    async function updateBranch(
        id: string,
        payload: BranchPayload,
    ): Promise<Branch> {
        const response = await api.put<Branch>(`/branches/${id}`, payload);

        await fetchBranches();

        return response.data;
    }

    // DESACTIVAR SUCURSAL
    async function deactivateBranch(id: string): Promise<Branch> {
        const response = await api.patch<Branch>(`/branches/${id}/deactivate`);

        await fetchBranches();

        if (branches.value.length === 0 && page.value > 1) {
            page.value -= 1;
            await fetchBranches();
        }

        return response.data;
    }

    // REACTIVAR SUCURSAL
    async function activateBranch(id: string): Promise<Branch> {
        const response = await api.patch<Branch>(`/branches/${id}/activate`);

        await fetchBranches();

        return response.data;
    }

    return {
        branches,
        total,
        page,
        limit,
        search,
        companyId,
        isActive,
        loading,
        error,

        fetchBranches,
        getBranch,
        createBranch,
        updateBranch,
        deactivateBranch,
        activateBranch,
    };
});
