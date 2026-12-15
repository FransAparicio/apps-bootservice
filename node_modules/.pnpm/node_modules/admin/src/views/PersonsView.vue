<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import Swal from 'sweetalert2';

import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Eye,
    UserX,
    Users,
    ChevronLeft,
    ChevronRight,
    FileText,
    Mail,
    Phone,
    SlidersHorizontal,
    Layers,
    RotateCcw,
    UserRound,
    UserCheck,
    Activity,
} from 'lucide-vue-next';

import { usePersonsStore } from '../stores/persons';
import PersonFormModal from '../components/PersonFormModal.vue';
import PersonDetailModal from '../components/PersonDetailModal.vue';
import BaseInput from '../components/ui/BaseInput.vue';
import BaseSelect from '../components/ui/BaseSelect.vue';
import StatCard from '../components/ui/StatCard.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';

import { debounce } from '../utils/debounce';

import type { Person, PersonPayload, PersonType } from '../types/person';
import type { SelectOption } from '../types/ui';

const store = usePersonsStore();

// Búsqueda en vivo mientras el usuario escribe
const searchNow = debounce(() => {
    void applyFilters();
}, 350);

onBeforeUnmount(() => searchNow.cancel());

function submitSearch(): void {
    searchNow.cancel();
    void applyFilters();
}

const modalOpen = ref(false);
const saving = ref(false);
const editingPerson = ref<Person | null>(null);

const detailOpen = ref(false);
const detailPerson = ref<Person | null>(null);
const detailLoading = ref(false);

const personTypeOptions: SelectOption[] = [
    { label: 'Todos los tipos', value: '' },
    { label: 'Persona natural', value: 'NATURAL' },
    { label: 'Persona jurídica', value: 'LEGAL' },
];

const statusOptions: SelectOption[] = [
    { label: 'Todos los estados', value: '' },
    { label: 'Solo activos', value: true },
    { label: 'Solo inactivos', value: false },
];

const personTypeModel = computed<string | number | boolean | null>({
    get: () => store.personType,
    set: (value) => {
        store.personType = (value ?? '') as PersonType | '';
        void applyFilters();
    },
});

const statusModel = computed<string | number | boolean | null>({
    get: () => store.isActive,
    set: (value) => {
        store.isActive = typeof value === 'boolean' ? value : '';
        void applyFilters();
    },
});

const totalPages = computed(() =>
    Math.max(1, Math.ceil(store.total / store.limit)),
);

const firstRecord = computed(() =>
    store.total === 0 ? 0 : (store.page - 1) * store.limit + 1,
);

const lastRecord = computed(() =>
    Math.min(store.page * store.limit, store.total),
);

const activeFilterCount = computed(
    () =>
        [
            store.search.trim(),
            store.personType,
            store.isActive !== '' ? String(store.isActive) : '',
        ].filter(Boolean).length,
);

const pageNumbers = computed<(number | '...')[]>(() => {
    const total = totalPages.value;
    const current = store.page;

    if (total <= 7) {
        return Array.from({ length: total }, (_, index) => index + 1);
    }

    const pages: (number | '...')[] = [1];

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
        pages.push('...');
    }

    for (let page = start; page <= end; page += 1) {
        pages.push(page);
    }

    if (end < total - 1) {
        pages.push('...');
    }

    pages.push(total);

    return pages;
});

function personName(person: Person): string {
    if (person.personType === 'LEGAL') {
        return person.businessName || 'Sin razón social';
    }

    return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim() || 'Sin nombre';
}

function initials(person: Person): string {
    return personName(person).trim().charAt(0).toUpperCase() || '?';
}

function openCreate(): void {
    editingPerson.value = null;
    modalOpen.value = true;
}

function openEdit(person: Person): void {
    editingPerson.value = person;
    modalOpen.value = true;
}

async function openDetail(person: Person): Promise<void> {
    detailPerson.value = person;
    detailOpen.value = true;
    detailLoading.value = true;

    try {
        detailPerson.value = await store.getPerson(person.id);
    } catch {
        // Se conserva la información del listado si falla el refresco.
    } finally {
        detailLoading.value = false;
    }
}

function closeDetail(): void {
    detailOpen.value = false;
    detailPerson.value = null;
}

function editFromDetail(): void {
    const person = detailPerson.value;

    closeDetail();

    if (person) {
        openEdit(person);
    }
}

async function toggleFromDetail(): Promise<void> {
    const person = detailPerson.value;

    if (!person) return;

    if (person.isActive) {
        await deactivatePerson(person);
    } else {
        await activatePerson(person);
    }

    try {
        detailPerson.value = await store.getPerson(person.id);
    } catch {
        // Si el refresco falla, mantenemos el estado previo.
    }
}

async function savePerson(payload: PersonPayload): Promise<void> {
    saving.value = true;

    try {
        if (editingPerson.value) {
            await store.updatePerson(editingPerson.value.id, payload);

            await Swal.fire({
                icon: 'success',
                title: 'Cambios guardados',
                text: 'La información se actualizó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        } else {
            await store.createPerson(payload);

            await Swal.fire({
                icon: 'success',
                title: 'Persona registrada',
                text: 'El registro se creó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        }

        modalOpen.value = false;
        editingPerson.value = null;
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'No se pudo guardar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
            confirmButtonColor: '#0c6444',
        });
    } finally {
        saving.value = false;
    }
}

async function deactivatePerson(person: Person): Promise<void> {
    const result = await Swal.fire({
        title: '¿Desactivar persona?',
        text: `Se desactivará el registro de ${personName(person)}. Sus datos históricos se conservarán.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, desactivar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#b91c1c',
        cancelButtonColor: '#64748b',
        reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
        await store.deactivatePerson(person.id);

        await Swal.fire({
            icon: 'success',
            title: 'Registro desactivado',
            text: 'La persona fue desactivada correctamente.',
            confirmButtonColor: '#0c6444',
        });
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'No se pudo desactivar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
            confirmButtonColor: '#0c6444',
        });
    }
}

async function activatePerson(person: Person): Promise<void> {
    const result = await Swal.fire({
        title: '¿Activar persona?',
        text: `Se activará nuevamente el registro de ${personName(person)}.`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, activar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#0c6444',
        cancelButtonColor: '#64748b',
        reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
        await store.activatePerson(person.id);

        await Swal.fire({
            icon: 'success',
            title: 'Registro activado',
            text: 'La persona fue activada correctamente.',
            confirmButtonColor: '#0c6444',
        });
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'No se pudo activar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
            confirmButtonColor: '#0c6444',
        });
    }
}

async function applyFilters(): Promise<void> {
    store.page = 1;

    try {
        await store.fetchPersons();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function changePage(newPage: number): Promise<void> {
    if (
        newPage < 1 ||
        newPage > totalPages.value ||
        store.loading
    ) {
        return;
    }

    store.page = newPage;

    try {
        await store.fetchPersons();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function refresh(): Promise<void> {
    try {
        await store.fetchPersons();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function clearFilters(): Promise<void> {
    store.search = '';
    store.personType = '';
    store.isActive = '';
    store.page = 1;
    await refresh();
}

onMounted(async () => {
    store.page = 1;
    store.limit = 5;

    try {
        await store.fetchPersons();
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: store.error,
            confirmButtonColor: '#0c6444',
        });
    }
});
</script>

<template>
    <div class="space-y-6">
        <!-- ================= ENCABEZADO ================= -->
        <section class="animate-fade-up flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div class="flex items-start gap-3.5">
                <div class="icon-tile h-12 w-12 shrink-0">
                    <Users :size="22" />
                </div>

                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        <span>Administración</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span>Núcleo del sistema</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span class="text-brand-600">Personas</span>
                    </div>

                    <h1 class="mt-1.5 text-[1.6rem] font-extrabold tracking-tight text-slate-900 sm:text-[1.85rem]">
                        Gestión de personas
                    </h1>

                    <p class="mt-1 text-[12.5px] text-slate-500">
                        Administra personas naturales y jurídicas en un solo lugar.
                    </p>
                </div>
            </div>

            <div class="flex shrink-0 items-center gap-2">
                <button
                    type="button"
                    :disabled="store.loading"
                    @click="refresh"
                    class="btn btn-secondary"
                >
                    <RefreshCw
                        :size="15"
                        :class="store.loading ? 'animate-spin' : ''"
                    />
                    <span class="hidden sm:inline">Actualizar</span>
                </button>

                <button
                    type="button"
                    @click="openCreate"
                    class="btn btn-primary"
                >
                    <Plus :size="17" />
                    Nueva persona
                </button>
            </div>
        </section>

        <!-- ================= INDICADORES ================= -->
        <section class="animate-fade-up grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style="animation-delay: 60ms">
            <StatCard
                label="Total de registros"
                :value="store.total"
                :icon="Users"
                tone="brand"
                hint="Personas activas e inactivas."
            />

            <StatCard
                label="Registros visibles"
                :value="store.persons.length"
                :icon="FileText"
                tone="sky"
                hint="En la página consultada."
            />

            <StatCard
                label="Página actual"
                :value="`${store.page} / ${totalPages}`"
                :icon="Layers"
                tone="amber"
                hint="Navegación del listado."
            />

            <StatCard
                label="Registros por página"
                :value="store.limit"
                :icon="Activity"
                tone="violet"
                hint="Configuración de paginación."
                :badge="activeFilterCount ? `${activeFilterCount} filtros` : 'Sin filtros'"
                :badge-tone="activeFilterCount ? 'success' : 'neutral'"
            />
        </section>

        <!-- ================= FILTROS ================= -->
        <section class="card animate-fade-up overflow-hidden" style="animation-delay: 110ms">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-brand-50/30 px-5 py-4">
                <div class="flex items-center gap-3">
                    <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                        <SlidersHorizontal :size="16" />
                    </div>
                    <div>
                        <h2 class="text-[13px] font-extrabold text-slate-900">
                            Filtros de búsqueda
                        </h2>
                        <p class="mt-0.5 text-[11px] text-slate-400">
                            Los filtros se aplican automáticamente.
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <span
                        v-if="activeFilterCount"
                        class="badge badge-success"
                    >
                        {{ activeFilterCount }} activos
                    </span>

                    <button
                        type="button"
                        :disabled="store.loading"
                        @click="clearFilters"
                        class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50"
                    >
                        <RotateCcw :size="13" />
                        Limpiar
                    </button>
                </div>
            </div>

            <div class="grid gap-4 p-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <BaseInput
                    v-model="store.search"
                    label="Buscar persona"
                    :icon="Search"
                    type="search"
                    placeholder="Nombre, documento o correo..."
                    autocomplete="off"
                    @update:model-value="searchNow"
                    @keyup.enter="submitSearch"
                />

                <div>
                    <label class="label">Tipo de persona</label>
                    <BaseSelect
                        v-model="personTypeModel"
                        :options="personTypeOptions"
                        :icon="UserRound"
                        aria-label="Filtrar por tipo de persona"
                    />
                </div>

                <div>
                    <label class="label">Estado</label>
                    <BaseSelect
                        v-model="statusModel"
                        :options="statusOptions"
                        :icon="Activity"
                        aria-label="Filtrar por estado"
                    />
                </div>
            </div>
        </section>

        <!-- ================= LISTADO ================= -->
        <section class="card animate-fade-up overflow-hidden" style="animation-delay: 160ms">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div class="flex items-center gap-3">
                    <div class="icon-tile h-9 w-9">
                        <FileText :size="17" />
                    </div>
                    <div>
                        <h2 class="text-[13px] font-extrabold text-slate-900">
                            Listado de personas
                        </h2>
                        <p class="mt-0.5 text-[11px] text-slate-400">
                            Consulta, busca y administra los registros.
                        </p>
                    </div>
                </div>

                <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                    {{ store.total }} registros
                </span>
            </div>

            <!-- TABLA ESCRITORIO -->
            <div class="hidden overflow-x-auto md:block">
                <table class="table-premium w-full min-w-[880px] text-left">
                    <thead>
                        <tr>
                            <th class="px-6 py-3.5">Persona</th>
                            <th class="px-6 py-3.5">Documento</th>
                            <th class="px-6 py-3.5">Contacto</th>
                            <th class="px-6 py-3.5">Tipo</th>
                            <th class="px-6 py-3.5">Estado</th>
                            <th class="px-6 py-3.5 text-right">Acciones</th>
                        </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100">
                        <!-- Cargando -->
                        <template v-if="store.loading">
                            <tr v-for="index in 5" :key="`skeleton-${index}`">
                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-3">
                                        <div class="skeleton h-10 w-10 rounded-xl" />
                                        <div class="space-y-2">
                                            <div class="skeleton h-3 w-36" />
                                            <div class="skeleton h-2.5 w-28" />
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-3 w-24" />
                                        <div class="skeleton h-2.5 w-14" />
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-2.5 w-28" />
                                        <div class="skeleton h-2.5 w-32" />
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="skeleton h-6 w-20 rounded-full" />
                                </td>
                                <td class="px-6 py-4">
                                    <div class="skeleton h-6 w-16 rounded-full" />
                                </td>
                                <td class="px-6 py-4">
                                    <div class="flex justify-end gap-2">
                                        <div class="skeleton h-9 w-9 rounded-lg" />
                                        <div class="skeleton h-9 w-9 rounded-lg" />
                                    </div>
                                </td>
                            </tr>
                        </template>

                        <!-- Vacío -->
                        <tr v-else-if="store.persons.length === 0">
                            <td colspan="6" class="px-6 py-14 text-center">
                                <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 ring-1 ring-slate-100">
                                    <Users :size="26" />
                                </div>
                                <p class="mt-4 text-sm font-bold text-slate-700">
                                    No se encontraron personas
                                </p>
                                <p class="mt-1 text-xs text-slate-400">
                                    Modifica los filtros o registra una nueva persona.
                                </p>
                                <button
                                    type="button"
                                    @click="openCreate"
                                    class="btn btn-primary mt-5"
                                >
                                    <Plus :size="15" />
                                    Registrar persona
                                </button>
                            </td>
                        </tr>

                        <!-- Datos -->
                        <template v-else>
                            <tr
                                v-for="person in store.persons"
                                :key="person.id"
                                class="group"
                            >
                                <td class="px-6 py-3.5">
                                    <div class="flex items-center gap-3">
                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/20">
                                            {{ initials(person) }}
                                        </div>
                                        <div class="min-w-0">
                                            <p class="truncate text-[13px] font-bold text-slate-800">
                                                {{ personName(person) }}
                                            </p>
                                            <p class="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-slate-400">
                                                <Mail :size="10" class="shrink-0" />
                                                {{ person.email || 'Sin correo' }}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <p class="text-[12.5px] font-bold text-slate-700">
                                        {{ person.documentNumber || 'Sin documento' }}
                                    </p>
                                    <span class="mt-1 inline-flex rounded-md bg-slate-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-400 ring-1 ring-slate-200/70">
                                        {{ person.documentType || 'N/A' }}
                                    </span>
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="space-y-1">
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-600">
                                            <Phone :size="12" class="text-slate-400" />
                                            {{ person.phone || 'Sin teléfono' }}
                                        </p>
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-400">
                                            <Mail :size="12" class="text-slate-400" />
                                            {{ person.email || 'Sin correo' }}
                                        </p>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="person.personType === 'NATURAL' ? 'Natural' : 'Jurídica'"
                                        :tone="person.personType === 'NATURAL' ? 'info' : 'violet'"
                                        :dot="false"
                                    />
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="person.isActive ? 'Activo' : 'Inactivo'"
                                        :tone="person.isActive ? 'success' : 'danger'"
                                    />
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="flex justify-end gap-1.5">
                                        <button
                                            type="button"
                                            title="Ver detalle"
                                            aria-label="Ver detalle de la persona"
                                            @click="openDetail(person)"
                                            class="btn-icon hover:!border-brand-200 hover:!bg-brand-50 hover:!text-brand-700"
                                        >
                                            <Eye :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Modificar persona"
                                            @click="openEdit(person)"
                                            class="btn-icon"
                                        >
                                            <Pencil :size="15" />
                                        </button>

                                        <button
                                            v-if="person.isActive"
                                            type="button"
                                            title="Desactivar persona"
                                            @click="deactivatePerson(person)"
                                            class="btn-icon hover:!border-rose-200 hover:!bg-rose-50 hover:!text-rose-600"
                                        >
                                            <UserX :size="15" />
                                        </button>

                                        <button
                                            v-else
                                            type="button"
                                            title="Activar persona"
                                            @click="activatePerson(person)"
                                            class="btn-icon hover:!border-emerald-200 hover:!bg-emerald-50 hover:!text-emerald-600"
                                        >
                                            <UserCheck :size="15" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>

            <!-- TARJETAS MÓVIL -->
            <div class="grid gap-3 p-4 md:hidden">
                <template v-if="store.loading">
                    <div
                        v-for="index in 3"
                        :key="`mobile-skeleton-${index}`"
                        class="rounded-2xl border border-slate-100 bg-white p-4"
                    >
                        <div class="flex items-center gap-3">
                            <div class="skeleton h-11 w-11 rounded-xl" />
                            <div class="flex-1 space-y-2">
                                <div class="skeleton h-3 w-2/3" />
                                <div class="skeleton h-2.5 w-1/3" />
                            </div>
                        </div>
                        <div class="mt-4 space-y-2.5">
                            <div class="skeleton h-2.5 w-full" />
                            <div class="skeleton h-2.5 w-4/5" />
                        </div>
                    </div>
                </template>

                <div
                    v-else-if="store.persons.length === 0"
                    class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center"
                >
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 ring-1 ring-slate-100">
                        <Users :size="26" />
                    </div>
                    <p class="mt-4 text-sm font-bold text-slate-700">
                        No hay registros disponibles
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                        Ajusta los filtros o crea una nueva persona.
                    </p>
                    <button
                        type="button"
                        @click="openCreate"
                        class="btn btn-primary mt-5"
                    >
                        <Plus :size="15" />
                        Registrar persona
                    </button>
                </div>

                <template v-else>
                    <article
                        v-for="person in store.persons"
                        :key="person.id"
                        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft"
                    >
                        <div class="h-1 w-full bg-gradient-to-r from-brand-500 via-emerald-400 to-gold-400" />

                        <div class="p-4">
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex min-w-0 items-center gap-3">
                                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/20">
                                        {{ initials(person) }}
                                    </div>
                                    <div class="min-w-0">
                                        <h3 class="break-words text-[13px] font-bold text-slate-800">
                                            {{ personName(person) }}
                                        </h3>
                                        <p class="mt-0.5 text-[11px] text-slate-400">
                                            {{ person.personType === 'NATURAL' ? 'Persona natural' : 'Persona jurídica' }}
                                        </p>
                                    </div>
                                </div>

                                <StatusBadge
                                    :label="person.isActive ? 'Activo' : 'Inactivo'"
                                    :tone="person.isActive ? 'success' : 'danger'"
                                />
                            </div>

                            <div class="mt-4 space-y-2.5 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                                <div class="flex items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <FileText :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ person.documentType || 'Sin documento' }}
                                        {{ person.documentNumber || '' }}
                                    </span>
                                </div>

                                <div class="flex min-w-0 items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Mail :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ person.email || 'Sin correo registrado' }}
                                    </span>
                                </div>

                                <div class="flex items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Phone :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ person.phone || 'Sin teléfono registrado' }}
                                    </span>
                                </div>
                            </div>

                            <div class="mt-3.5 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    @click="openDetail(person)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-brand-100 bg-brand-50/70 px-3 py-2.5 text-[11.5px] font-bold text-brand-700 transition hover:border-brand-200 hover:bg-brand-100 active:scale-[0.99]"
                                >
                                    <Eye :size="14" />
                                    Ver detalle
                                </button>

                                <button
                                    type="button"
                                    @click="openEdit(person)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11.5px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-[0.99]"
                                >
                                    <Pencil :size="14" />
                                    Modificar
                                </button>
                            </div>

                            <div class="mt-2">
                                <button
                                    v-if="person.isActive"
                                    type="button"
                                    @click="deactivatePerson(person)"
                                    class="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-[11.5px] font-bold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 active:scale-[0.99]"
                                >
                                    <UserX :size="14" />
                                    Desactivar
                                </button>

                                <button
                                    v-else
                                    type="button"
                                    @click="activatePerson(person)"
                                    class="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2.5 text-[11.5px] font-bold text-emerald-700 transition hover:border-emerald-200 hover:bg-emerald-100 active:scale-[0.99]"
                                >
                                    <UserCheck :size="14" />
                                    Activar
                                </button>
                            </div>
                        </div>
                    </article>
                </template>
            </div>

            <!-- PAGINACIÓN -->
            <div class="flex flex-col items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/40 px-5 py-4 sm:flex-row">
                <p class="text-[11.5px] text-slate-500">
                    Mostrando
                    <strong class="font-extrabold text-slate-700">{{ firstRecord }}–{{ lastRecord }}</strong>
                    de
                    <strong class="font-extrabold text-slate-700">{{ store.total }}</strong>
                    registros
                </p>

                <div class="flex items-center gap-1.5">
                    <button
                        type="button"
                        aria-label="Página anterior"
                        @click="changePage(store.page - 1)"
                        :disabled="store.page <= 1 || store.loading"
                        class="page-btn disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft :size="16" />
                    </button>

                    <template v-for="(page, index) in pageNumbers" :key="`${page}-${index}`">
                        <span
                            v-if="page === '...'"
                            class="px-1 text-xs font-bold text-slate-400"
                        >
                            …
                        </span>

                        <button
                            v-else
                            type="button"
                            :aria-label="`Ir a la página ${page}`"
                            :aria-current="page === store.page ? 'page' : undefined"
                            :disabled="store.loading"
                            :class="[
                                'page-btn',
                                page === store.page ? 'page-btn-active' : '',
                            ]"
                            @click="changePage(page)"
                        >
                            {{ page }}
                        </button>
                    </template>

                    <button
                        type="button"
                        aria-label="Página siguiente"
                        @click="changePage(store.page + 1)"
                        :disabled="store.page >= totalPages || store.loading"
                        class="page-btn disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronRight :size="16" />
                    </button>
                </div>
            </div>
        </section>

        <PersonFormModal
            :open="modalOpen"
            :person="editingPerson"
            :saving="saving"
            @close="modalOpen = false"
            @save="savePerson"
        />

        <PersonDetailModal
            :open="detailOpen"
            :person="detailPerson"
            :loading="detailLoading"
            @close="closeDetail"
            @edit="editFromDetail"
            @toggle-active="toggleFromDetail"
        />
    </div>
</template>
