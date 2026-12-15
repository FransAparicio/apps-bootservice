import { defineStore } from 'pinia';
import { ref } from 'vue';

import api from '../services/api';
import { getApiErrorMessage } from '../services/errors';

import type {
    Person,
    PersonPayload,
    PaginatedPersons,
    PersonType,
} from '../types/person';

export const usePersonsStore = defineStore('persons', () => {

    const persons = ref<Person[]>([]);

    const total = ref(0);

    const page = ref(1);

    const limit = ref(5);

    const search = ref('');

    const personType = ref<PersonType | ''>('');

    const isActive = ref<boolean | ''>('');

    const loading = ref(false);

    const error = ref('');

    // LISTAR PERSONAS
    async function fetchPersons() {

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

            if (personType.value) {
                params.personType = personType.value;
            }

            if (isActive.value !== '') {
                params.isActive = isActive.value;
            }

            const response = await api.get<PaginatedPersons>(
                '/persons',
                { params },
            );

            persons.value = response.data.data;
            total.value = response.data.total;

        } catch (exception) {

            error.value = getApiErrorMessage(exception);
            throw exception;

        } finally {

            loading.value = false;
        }
    }

    // OBTENER DETALLE
    async function getPerson(id: string): Promise<Person> {

        const response = await api.get<Person>(`/persons/${id}`);

        return response.data;
    }

    // REGISTRAR PERSONA
    async function createPerson(payload: PersonPayload): Promise<Person> {

        const response = await api.post<Person>('/persons', payload);

        page.value = 1;

        await fetchPersons();

        return response.data;
    }

    // MODIFICAR PERSONA
    async function updatePerson(
        id: string,
        payload: PersonPayload,
    ): Promise<Person> {

        const response = await api.put<Person>(`/persons/${id}`, payload);

        await fetchPersons();

        return response.data;
    }

    // DESACTIVAR (ELIMINACIÓN LÓGICA)
    async function deactivatePerson(id: string): Promise<Person> {

        const response = await api.patch<Person>(`/persons/${id}/deactivate`);

        await fetchPersons();

        if (persons.value.length === 0 && page.value > 1) {
            page.value--;
            await fetchPersons();
        }

        return response.data;
    }

    // REACTIVAR
    async function activatePerson(id: string): Promise<Person> {

        const response = await api.patch<Person>(`/persons/${id}/activate`);

        await fetchPersons();

        return response.data;
    }

    return {
        persons,
        total,
        page,
        limit,
        search,
        personType,
        isActive,
        loading,
        error,

        fetchPersons,
        getPerson,
        createPerson,
        updatePerson,
        deactivatePerson,
        activatePerson,
    };
});