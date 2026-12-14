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

    // REGISTRAR SUCURSAL
    async function createBranch(payload: BranchPayload): Promise<void> {
        await api.post('/branches', payload);

        page.value = 1;

        await fetchBranches();
    }

    // MODIFICAR SUCURSAL
    async function updateBranch(
        id: string,
        payload: BranchPayload,
    ): Promise<void> {
        await api.put(`/branches/${id}`, payload);

        await fetchBranches();
    }

    // DESACTIVAR SUCURSAL
    async function deleteBranch(id: string): Promise<void> {
        await api.delete(`/branches/${id}`);

        await fetchBranches();

        if (branches.value.length === 0 && page.value > 1) {
            page.value -= 1;
            await fetchBranches();
        }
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
        createBranch,
        updateBranch,
        deleteBranch,
    };
});
