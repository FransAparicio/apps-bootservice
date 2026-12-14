<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';

import Swal from 'sweetalert2';

import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    UserX,
    Users,
    ChevronLeft,
    ChevronRight,
    FileText,
    Mail,
    Phone,
} from 'lucide-vue-next';

import { usePersonsStore } from '../stores/persons';

import PersonFormModal from '../components/PersonFormModal.vue';

import type {
    Person,
    PersonPayload,
} from '../types/person';

const store = usePersonsStore();

const modalOpen = ref(false);

const editingPerson = ref<Person | null>(null);

const totalPages = computed(() =>
    Math.max(1, Math.ceil(store.total / store.limit))
);

function personName(person: Person) {

    if (person.personType === 'LEGAL') {
        return person.businessName || 'Sin razón social';
    }

    return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim();
}

function openCreate() {

    editingPerson.value = null;

    modalOpen.value = true;
}

function openEdit(person: Person) {

    editingPerson.value = person;

    modalOpen.value = true;
}

async function savePerson(payload: PersonPayload) {

    try {

        if (editingPerson.value) {

            await store.updatePerson(
                editingPerson.value.id,
                payload,
            );

            await Swal.fire({
                icon: 'success',
                title: 'Cambios guardados',
                text: 'La información se actualizó correctamente.',
                confirmButtonColor: '#059669',
            });

        } else {

            await store.createPerson(payload);

            await Swal.fire({
                icon: 'success',
                title: 'Persona registrada',
                text: 'El registro se creó correctamente.',
                confirmButtonColor: '#059669',
            });
        }

        modalOpen.value = false;

        editingPerson.value = null;

    } catch {

        Swal.fire({
            icon: 'error',
            title: 'No se pudo guardar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
            confirmButtonColor: '#059669',
        });
    }
}

async function deactivatePerson(person: Person) {

    const result = await Swal.fire({

        title: '¿Desactivar persona?',

        text: `Se desactivará el registro de ${personName(person)}. Sus datos históricos se conservarán.`,

        icon: 'warning',

        showCancelButton: true,

        confirmButtonText: 'Sí, desactivar',

        cancelButtonText: 'Cancelar',

        confirmButtonColor: '#dc2626',

        cancelButtonColor: '#64748b',

        reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {

        await store.deletePerson(person.id);

        await Swal.fire({
            icon: 'success',
            title: 'Registro desactivado',
            text: 'La persona fue desactivada correctamente.',
            confirmButtonColor: '#059669',
        });

    } catch {

        Swal.fire({
            icon: 'error',
            title: 'No se pudo desactivar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
        });
    }
}

async function applyFilters() {

    store.page = 1;

    try {
        await store.fetchPersons();
    } catch {
        Swal.fire('Error', store.error, 'error');
    }
}

async function changePage(newPage: number) {

    if (newPage < 1 || newPage > totalPages.value) return;

    store.page = newPage;

    try {
        await store.fetchPersons();
    } catch {
        Swal.fire('Error', store.error, 'error');
    }
}

async function refresh() {

    try {
        await store.fetchPersons();
    } catch {
        Swal.fire('Error', store.error, 'error');
    }
}

onMounted(async () => {

    store.page = 1;
    store.limit = 5;

    try {
        await store.fetchPersons();
    } catch {
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: store.error,
        });
    }
});
</script>

<template>

    <div class="space-y-6">

        <!-- ENCABEZADO -->
        <section class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>

                <div class="flex items-center gap-2 text-xs text-slate-400">
                    <span>Administración</span>
                    <span>/</span>
                    <span class="font-semibold text-emerald-600">
                        Personas
                    </span>
                </div>

                <h1 class="mt-2 text-2xl font-bold text-slate-800">
                    Gestión de personas
                </h1>

                <p class="mt-1 text-sm text-slate-500">
                    Administra personas naturales y jurídicas.
                </p>

            </div>

            <button
                @click="openCreate"
                class="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
                <Plus :size="19" />

                Nueva persona
            </button>

        </section>

        <!-- TARJETAS -->
        <section class="grid gap-4 sm:grid-cols-2">

            <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div class="flex items-center justify-between">

                    <div>
                        <p class="text-sm text-slate-500">
                            Total de registros
                        </p>

                        <h3 class="mt-2 text-3xl font-bold text-slate-800">
                            {{ store.total }}
                        </h3>
                    </div>

                    <div class="rounded-xl bg-emerald-50 p-4 text-emerald-600">
                        <Users :size="25" />
                    </div>

                </div>

            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                <div class="flex items-center justify-between">

                    <div>
                        <p class="text-sm text-slate-500">
                            Registros por página
                        </p>

                        <h3 class="mt-2 text-3xl font-bold text-slate-800">
                            {{ store.limit }}
                        </h3>
                    </div>

                    <div class="rounded-xl bg-blue-50 p-4 text-blue-600">
                        <FileText :size="25" />
                    </div>

                </div>

            </div>

        </section>

        <!-- TABLA -->
        <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <!-- FILTROS -->
            <div class="space-y-4 border-b border-slate-100 p-5">

                <div>
                    <h2 class="font-bold text-slate-800">
                        Listado de personas
                    </h2>

                    <p class="mt-1 text-xs text-slate-400">
                        Consulta, busca y administra los registros.
                    </p>
                </div>

                <div class="grid gap-3 md:grid-cols-4">

                    <!-- BUSCADOR -->
                    <div class="relative md:col-span-2">

                        <Search
                            class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            :size="18"
                        />

                        <input
                            v-model="store.search"
                            @keyup.enter="applyFilters"
                            type="search"
                            placeholder="Buscar nombre, documento o correo..."
                            class="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                        />

                    </div>

                    <!-- TIPO -->
                    <select
                        v-model="store.personType"
                        @change="applyFilters"
                        class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
                    >
                        <option value="">Todos los tipos</option>
                        <option value="NATURAL">Persona natural</option>
                        <option value="LEGAL">Persona jurídica</option>
                    </select>

                    <!-- ESTADO -->
                    <select
                        v-model="store.isActive"
                        @change="applyFilters"
                        class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
                    >
                        <option value="">Todos los estados</option>
                        <option :value="true">Activos</option>
                        <option :value="false">Inactivos</option>
                    </select>

                </div>

                <div class="flex justify-end">

                    <button
                        @click="refresh"
                        class="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                    >
                        <RefreshCw :size="15" />
                        Actualizar listado
                    </button>

                </div>

            </div>

            <!-- TABLA RESPONSIVE -->
            <div class="overflow-x-auto">

                <table class="w-full min-w-[850px] text-left">

                    <thead class="bg-slate-50">

                        <tr class="text-xs uppercase tracking-wider text-slate-500">

                            <th class="px-6 py-4 font-semibold">
                                Persona
                            </th>

                            <th class="px-6 py-4 font-semibold">
                                Documento
                            </th>

                            <th class="px-6 py-4 font-semibold">
                                Contacto
                            </th>

                            <th class="px-6 py-4 font-semibold">
                                Tipo
                            </th>

                            <th class="px-6 py-4 font-semibold">
                                Estado
                            </th>

                            <th class="px-6 py-4 text-right font-semibold">
                                Acciones
                            </th>

                        </tr>

                    </thead>

                    <tbody class="divide-y divide-slate-100">

                        <!-- CARGANDO -->
                        <tr v-if="store.loading">

                            <td colspan="6" class="p-12 text-center text-sm text-slate-400">
                                Cargando información...
                            </td>

                        </tr>

                        <!-- SIN REGISTROS -->
                        <tr v-else-if="store.persons.length === 0">

                            <td colspan="6" class="p-12 text-center">

                                <Users class="mx-auto text-slate-300" :size="38" />

                                <p class="mt-3 font-semibold text-slate-600">
                                    No se encontraron personas
                                </p>

                                <p class="mt-1 text-xs text-slate-400">
                                    Intenta modificar los filtros o registra una nueva persona.
                                </p>

                                <button
                                    @click="openCreate"
                                    class="mt-4 text-sm font-semibold text-emerald-600"
                                >
                                    Registrar persona
                                </button>

                            </td>

                        </tr>

                        <!-- REGISTROS -->
                        <tr
                            v-for="person in store.persons"
                            :key="person.id"
                            class="transition hover:bg-slate-50/80"
                        >

                            <!-- PERSONA -->
                            <td class="px-6 py-4">

                                <div class="flex items-center gap-3">

                                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                                        {{ personName(person).charAt(0).toUpperCase() }}
                                    </div>

                                    <div>

                                        <p class="text-sm font-semibold text-slate-800">
                                            {{ personName(person) }}
                                        </p>

                                        <p class="text-xs text-slate-400">
                                            {{ person.email || 'Sin correo' }}
                                        </p>

                                    </div>

                                </div>

                            </td>

                            <!-- DOCUMENTO -->
                            <td class="px-6 py-4">

                                <p class="text-sm font-medium text-slate-700">
                                    {{ person.documentNumber || 'Sin documento' }}
                                </p>

                                <p class="text-xs text-slate-400">
                                    {{ person.documentType || '-' }}
                                </p>

                            </td>

                            <!-- CONTACTO -->
                            <td class="px-6 py-4">

                                <div class="space-y-1">

                                    <p class="flex items-center gap-2 text-xs text-slate-600">
                                        <Phone :size="13" class="text-slate-400" />
                                        {{ person.phone || '-' }}
                                    </p>

                                    <p class="flex items-center gap-2 text-xs text-slate-500">
                                        <Mail :size="13" class="text-slate-400" />
                                        {{ person.email || '-' }}
                                    </p>

                                </div>

                            </td>

                            <!-- TIPO -->
                            <td class="px-6 py-4">

                                <span
                                    :class="person.personType === 'NATURAL'
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'bg-violet-50 text-violet-700'"
                                    class="rounded-full px-3 py-1.5 text-xs font-semibold"
                                >
                                    {{ person.personType === 'NATURAL' ? 'Natural' : 'Jurídica' }}
                                </span>

                            </td>

                            <!-- ESTADO -->
                            <td class="px-6 py-4">

                                <span
                                    :class="person.isActive
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-red-50 text-red-700'"
                                    class="rounded-full px-3 py-1.5 text-xs font-semibold"
                                >
                                    {{ person.isActive ? 'Activo' : 'Inactivo' }}
                                </span>

                            </td>

                            <!-- ACCIONES -->
                            <td class="px-6 py-4">

                                <div class="flex justify-end gap-2">

                                    <button
                                        @click="openEdit(person)"
                                        title="Modificar persona"
                                        class="rounded-lg border border-slate-200 p-2 text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                                    >
                                        <Pencil :size="16" />
                                    </button>

                                    <button
                                        v-if="person.isActive"
                                        @click="deactivatePerson(person)"
                                        title="Desactivar persona"
                                        class="rounded-lg border border-slate-200 p-2 text-red-500 transition hover:border-red-200 hover:bg-red-50"
                                    >
                                        <UserX :size="16" />
                                    </button>

                                </div>

                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>

            <!-- PAGINACIÓN -->
            <div class="flex flex-col items-center justify-between gap-4 border-t border-slate-100 p-5 sm:flex-row">

                <p class="text-xs text-slate-500">

                    Mostrando

                    <strong class="text-slate-700">
                        {{ store.persons.length }}
                    </strong>

                    de

                    <strong class="text-slate-700">
                        {{ store.total }}
                    </strong>

                    registros

                </p>

                <div class="flex items-center gap-2">

                    <button
                        @click="changePage(store.page - 1)"
                        :disabled="store.page <= 1 || store.loading"
                        class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft :size="18" />
                    </button>

                    <span class="px-3 text-sm font-semibold text-slate-700">
                        Página {{ store.page }} de {{ totalPages }}
                    </span>

                    <button
                        @click="changePage(store.page + 1)"
                        :disabled="store.page >= totalPages || store.loading"
                        class="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronRight :size="18" />
                    </button>

                </div>

            </div>

        </section>

        <!-- MODAL -->
        <PersonFormModal
            :open="modalOpen"
            :person="editingPerson"
            @close="modalOpen = false"
            @save="savePerson"
        />

    </div>

</template>