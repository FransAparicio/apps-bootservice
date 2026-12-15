import { defineStore } from 'pinia';
import { ref } from 'vue';

import api from '../services/api';
import { getApiErrorMessage } from '../services/errors';

import type {
    ChangeUserPasswordPayload,
    CreateUserPayload,
    PaginatedUsers,
    UpdateUserPayload,
    User,
} from '../types/user';

export const useUsersStore = defineStore('users', () => {

    const users = ref<User[]>([]);

    const total = ref(0);

    const page = ref(1);

    const limit = ref(5);

    const search = ref('');

    const isActive = ref<boolean | ''>('');

    const loading = ref(false);

    const error = ref('');

    // LISTAR USUARIOS
    async function fetchUsers(): Promise<void> {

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

            const response = await api.get<PaginatedUsers>(
                '/users',
                { params },
            );

            users.value = response.data.data;
            total.value = response.data.total;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;

        } finally {

            loading.value = false;
        }
    }

    // OBTENER DETALLE
    async function getUser(id: string): Promise<User> {

        const response = await api.get<User>(`/users/${id}`);

        return response.data;
    }

    // REGISTRAR USUARIO
    async function createUser(payload: CreateUserPayload): Promise<User> {

        error.value = '';

        try {

            const response = await api.post<User>('/users', payload);

            page.value = 1;

            await fetchUsers();

            return response.data;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;
        }
    }

    // MODIFICAR USUARIO
    async function updateUser(
        id: string,
        payload: UpdateUserPayload,
    ): Promise<User> {

        error.value = '';

        try {

            const response = await api.put<User>(`/users/${id}`, payload);

            await fetchUsers();

            return response.data;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;
        }
    }

    // CAMBIAR CONTRASEÑA
    async function changePassword(
        id: string,
        payload: ChangeUserPasswordPayload,
    ): Promise<void> {

        error.value = '';

        try {

            await api.patch(`/users/${id}/password`, payload);

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;
        }
    }

    // DESACTIVAR USUARIO (ELIMINACIÓN LÓGICA)
    async function deactivateUser(id: string): Promise<User> {

        error.value = '';

        try {

            const response = await api.patch<User>(`/users/${id}/deactivate`);

            await fetchUsers();

            if (users.value.length === 0 && page.value > 1) {
                page.value -= 1;
                await fetchUsers();
            }

            return response.data;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;
        }
    }

    // REACTIVAR USUARIO
    async function activateUser(id: string): Promise<User> {

        error.value = '';

        try {

            const response = await api.patch<User>(`/users/${id}/activate`);

            await fetchUsers();

            return response.data;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;
        }
    }

    return {
        users,
        total,
        page,
        limit,
        search,
        isActive,
        loading,
        error,

        fetchUsers,
        getUser,
        createUser,
        updateUser,
        changePassword,
        deactivateUser,
        activateUser,
    };
});
