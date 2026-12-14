import { defineStore } from 'pinia';
import { ref } from 'vue';
import axios from 'axios';

import api from '../services/api';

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

    function getErrorMessage(exception: unknown): string {

        if (axios.isAxiosError(exception)) {

            if (!exception.response) {
                return 'No se pudo conectar con la API. Verifica que el servidor esté en ejecución.';
            }

            const message = exception.response?.data?.message;

            if (Array.isArray(message)) {
                return message.join(', ');
            }

            return message || exception.message;
        }

        return 'Ocurrió un error inesperado.';
    }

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

            error.value = getErrorMessage(exception);
            throw exception;

        } finally {

            loading.value = false;
        }
    }

    // REGISTRAR PERSONA
    async function createPerson(payload: PersonPayload) {

        await api.post('/persons', payload);

        page.value = 1;

        await fetchPersons();
    }

    // MODIFICAR PERSONA
    async function updatePerson(
        id: string,
        payload: PersonPayload,
    ) {

        await api.put(`/persons/${id}`, payload);

        await fetchPersons();
    }

    // ELIMINAR LÓGICAMENTE
    async function deletePerson(id: string) {

        await api.delete(`/persons/${id}`);

        await fetchPersons();

        if (persons.value.length === 0 && page.value > 1) {
            page.value--;
            await fetchPersons();
        }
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
        createPerson,
        updatePerson,
        deletePerson,
    };
});