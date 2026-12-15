<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Swal from 'sweetalert2';

import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Eye,
    Store,
    Building2,
    Mail,
    Phone,
    MapPin,
    SlidersHorizontal,
    RotateCcw,
    Activity,
    Hash,
    Layers,
    ChevronRight,
    PowerOff,
    CircleCheck,
} from 'lucide-vue-next';

import { useBranchesStore } from '../stores/branches';
import { useCompaniesStore } from '../stores/companies';
import BranchFormModal from '../components/BranchFormModal.vue';
import BranchDetailModal from '../components/BranchDetailModal.vue';
import BaseInput from '../components/ui/BaseInput.vue';
import BaseSelect from '../components/ui/BaseSelect.vue';
import StatCard from '../components/ui/StatCard.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';
import PaginationBar from '../components/ui/PaginationBar.vue';

import { debounce } from '../utils/debounce';

import type { Branch, BranchPayload } from '../types/branch';
import type { SelectOption } from '../types/ui';

const store = useBranchesStore();
const companiesStore = useCompaniesStore();

const router = useRouter();
const route = useRoute();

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
const editingBranch = ref<Branch | null>(null);

const detailOpen = ref(false);
const detailBranch = ref<Branch | null>(null);
const detailLoading = ref(false);

const statusOptions: SelectOption[] = [
    { label: 'Todos los estados', value: '' },
    { label: 'Solo activas', value: true },
    { label: 'Solo inactivas', value: false },
];

const companyFilterOptions = computed<SelectOption[]>(() => [
    { label: 'Todas las empresas', value: '' },
    ...companiesStore.options.map((company) => ({
        label: `${company.code} · ${company.tradeName || company.legalName}${company.isActive ? '' : ' (inactiva)'}`,
        value: company.id,
    })),
]);

const companyFilterModel = computed<string | number | boolean | null>({
    get: () => store.companyId,
    set: (value) => {
        store.companyId = typeof value === 'string' ? value : '';
        syncCompanyQuery();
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

const activeFilterCount = computed(
    () =>
        [
            store.search.trim(),
            store.companyId,
            store.isActive !== '' ? String(store.isActive) : '',
        ].filter(Boolean).length,
);

function syncCompanyQuery(): void {
    const query = { ...route.query };

    if (store.companyId) {
        query.companyId = store.companyId;
    } else {
        delete query.companyId;
    }

    if (query.companyId === route.query.companyId) return;

    void router.replace({ query });
}

function openCreate(): void {
    editingBranch.value = null;
    modalOpen.value = true;
}

function openEdit(branch: Branch): void {
    editingBranch.value = branch;
    modalOpen.value = true;
}

function goToCompany(branch: Branch): void {
    const company = branch.company;

    if (!company) return;

    void router.push({
        path: '/companies',
        query: { search: company.tradeName || company.legalName },
    });
}

async function openDetail(branch: Branch): Promise<void> {
    detailBranch.value = branch;
    detailOpen.value = true;
    detailLoading.value = true;

    try {
        detailBranch.value = await store.getBranch(branch.id);
    } catch {
        // Se conserva la información del listado si falla el refresco.
    } finally {
        detailLoading.value = false;
    }
}

function closeDetail(): void {
    detailOpen.value = false;
    detailBranch.value = null;
}

function editFromDetail(): void {
    const branch = detailBranch.value;

    closeDetail();

    if (branch) {
        openEdit(branch);
    }
}

function companyFromDetail(): void {
    const branch = detailBranch.value;

    closeDetail();

    if (branch) {
        goToCompany(branch);
    }
}

async function toggleFromDetail(): Promise<void> {
    const branch = detailBranch.value;

    if (!branch) return;

    if (branch.isActive) {
        await deactivateBranch(branch);
    } else {
        await activateBranch(branch);
    }

    try {
        detailBranch.value = await store.getBranch(branch.id);
    } catch {
        // Si el refresco falla, mantenemos el estado previo.
    }
}

async function saveBranch(payload: BranchPayload): Promise<void> {
    saving.value = true;

    try {
        if (editingBranch.value) {
            await store.updateBranch(editingBranch.value.id, payload);

            await Swal.fire({
                icon: 'success',
                title: 'Cambios guardados',
                text: 'La sucursal se actualizó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        } else {
            await store.createBranch(payload);

            await Swal.fire({
                icon: 'success',
                title: 'Sucursal registrada',
                text: 'La sucursal se creó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        }

        modalOpen.value = false;
        editingBranch.value = null;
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

async function deactivateBranch(branch: Branch): Promise<void> {
    const result = await Swal.fire({
        title: '¿Desactivar sucursal?',
        text: `Se desactivará la sucursal ${branch.name}. Sus datos históricos se conservarán.`,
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
        await store.deactivateBranch(branch.id);

        await Swal.fire({
            icon: 'success',
            title: 'Sucursal desactivada',
            text: 'La sucursal fue desactivada correctamente.',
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

async function activateBranch(branch: Branch): Promise<void> {
    const result = await Swal.fire({
        title: '¿Activar sucursal?',
        text: `Se activará nuevamente la sucursal ${branch.name}.`,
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
        await store.activateBranch(branch.id);

        await Swal.fire({
            icon: 'success',
            title: 'Sucursal activada',
            text: 'La sucursal fue activada correctamente.',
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
        await store.fetchBranches();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function changePage(newPage: number): Promise<void> {
    store.page = newPage;

    try {
        await store.fetchBranches();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function refresh(): Promise<void> {
    try {
        await store.fetchBranches();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function clearFilters(): Promise<void> {
    store.search = '';
    store.companyId = '';
    store.isActive = '';
    store.page = 1;
    syncCompanyQuery();
    await refresh();
}

onMounted(async () => {
    store.page = 1;
    store.limit = 5;
    store.search = '';
    store.isActive = '';
    store.companyId =
        typeof route.query.companyId === 'string' ? route.query.companyId : '';

    const results = await Promise.allSettled([
        store.fetchBranches(),
        companiesStore.fetchOptions(),
    ]);

    if (results[0]?.status === 'rejected') {
        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: store.error,
            confirmButtonColor: '#0c6444',
        });
    }
});

watch(
    () => route.query.companyId,
    (value) => {
        const next = typeof value === 'string' ? value : '';

        if (next === store.companyId) return;

        store.companyId = next;
        void applyFilters();
    },
);
</script>

<template>
    <div class="space-y-6">
        <!-- ================= ENCABEZADO ================= -->
        <section class="animate-fade-up flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div class="flex items-start gap-3.5">
                <div class="icon-tile h-12 w-12 shrink-0">
                    <Store :size="22" />
                </div>

                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        <span>Administración</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span>Núcleo del sistema</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span class="text-brand-600">Sucursales</span>
                    </div>

                    <h1 class="mt-1.5 text-[1.6rem] font-extrabold tracking-tight text-slate-900 sm:text-[1.85rem]">
                        Gestión de sucursales
                    </h1>

                    <p class="mt-1 text-[12.5px] text-slate-500">
                        Administra las sucursales de cada empresa y sus datos de contacto.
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
                    Nueva sucursal
                </button>
            </div>
        </section>

        <!-- ================= INDICADORES ================= -->
        <section class="animate-fade-up grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style="animation-delay: 60ms">
            <StatCard
                label="Total de sucursales"
                :value="store.total"
                :icon="Store"
                tone="brand"
                hint="Sucursales activas e inactivas."
            />

            <StatCard
                label="Registros visibles"
                :value="store.branches.length"
                :icon="Layers"
                tone="sky"
                hint="En la página consultada."
            />

            <StatCard
                label="Página actual"
                :value="`${store.page} / ${Math.max(1, Math.ceil(store.total / store.limit))}`"
                :icon="Activity"
                tone="amber"
                hint="Navegación del listado."
            />

            <StatCard
                label="Registros por página"
                :value="store.limit"
                :icon="Hash"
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
                            Filtra por empresa, estado o datos de la sucursal.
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

            <div class="grid gap-4 p-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <BaseInput
                    v-model="store.search"
                    label="Buscar sucursal"
                    :icon="Search"
                    type="search"
                    placeholder="Código, nombre, dirección o correo..."
                    autocomplete="off"
                    @update:model-value="searchNow"
                    @keyup.enter="submitSearch"
                />

                <div>
                    <label class="label">Empresa</label>
                    <BaseSelect
                        v-model="companyFilterModel"
                        :options="companyFilterOptions"
                        :icon="Building2"
                        aria-label="Filtrar por empresa"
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
                        <Store :size="17" />
                    </div>
                    <div>
                        <h2 class="text-[13px] font-extrabold text-slate-900">
                            Listado de sucursales
                        </h2>
                        <p class="mt-0.5 text-[11px] text-slate-400">
                            Consulta y administra las sucursales registradas.
                        </p>
                    </div>
                </div>

                <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                    {{ store.total }} sucursales
                </span>
            </div>

            <!-- TABLA ESCRITORIO -->
            <div class="hidden overflow-x-auto md:block">
                <table class="table-premium w-full min-w-[900px] text-left">
                    <thead>
                        <tr>
                            <th class="px-6 py-3.5">Sucursal</th>
                            <th class="px-6 py-3.5">Empresa</th>
                            <th class="px-6 py-3.5">Contacto</th>
                            <th class="px-6 py-3.5">Estado</th>
                            <th class="px-6 py-3.5 text-right">Acciones</th>
                        </tr>
                    </thead>

                    <tbody class="divide-y divide-slate-100">
                        <template v-if="store.loading">
                            <tr v-for="index in 5" :key="`skeleton-${index}`">
                                <td class="px-6 py-4">
                                    <div class="flex items-center gap-3">
                                        <div class="skeleton h-10 w-10 rounded-xl" />
                                        <div class="space-y-2">
                                            <div class="skeleton h-3 w-36" />
                                            <div class="skeleton h-2.5 w-20" />
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-3 w-32" />
                                        <div class="skeleton h-2.5 w-16" />
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-2.5 w-32" />
                                        <div class="skeleton h-2.5 w-24" />
                                    </div>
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

                        <tr v-else-if="store.branches.length === 0">
                            <td colspan="5" class="px-6 py-14 text-center">
                                <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 ring-1 ring-slate-100">
                                    <Store :size="26" />
                                </div>
                                <p class="mt-4 text-sm font-bold text-slate-700">
                                    No se encontraron sucursales
                                </p>
                                <p class="mt-1 text-xs text-slate-400">
                                    Modifica los filtros o registra una nueva sucursal.
                                </p>
                                <button
                                    type="button"
                                    @click="openCreate"
                                    class="btn btn-primary mt-5"
                                >
                                    <Plus :size="15" />
                                    Registrar sucursal
                                </button>
                            </td>
                        </tr>

                        <template v-else>
                            <tr
                                v-for="branch in store.branches"
                                :key="branch.id"
                                class="group"
                            >
                                <td class="px-6 py-3.5">
                                    <div class="flex items-center gap-3">
                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/20">
                                            <Store :size="18" />
                                        </div>
                                        <div class="min-w-0">
                                            <p class="truncate text-[13px] font-bold text-slate-800">
                                                {{ branch.name }}
                                            </p>
                                            <div class="mt-1 flex items-center gap-1.5">
                                                <span class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                                                    {{ branch.code }}
                                                </span>
                                                <span class="truncate text-[11px] text-slate-400">
                                                    {{ branch.address || 'Sin dirección' }}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="flex items-center gap-2">
                                        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                            <Building2 :size="14" />
                                        </div>
                                        <div class="min-w-0">
                                            <p class="truncate text-[12px] font-bold text-slate-700">
                                                {{ branch.company?.tradeName || branch.company?.legalName || 'Empresa no disponible' }}
                                            </p>
                                            <p class="mt-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-slate-400">
                                                {{ branch.company?.code || '—' }}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="space-y-1">
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-600">
                                            <Mail :size="12" class="text-slate-400" />
                                            {{ branch.email || 'Sin correo' }}
                                        </p>
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-500">
                                            <Phone :size="12" class="text-slate-400" />
                                            {{ branch.phone || 'Sin teléfono' }}
                                        </p>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="branch.isActive ? 'Activa' : 'Inactiva'"
                                        :tone="branch.isActive ? 'success' : 'danger'"
                                    />
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="flex justify-end gap-1.5">
                                        <button
                                            type="button"
                                            title="Ver detalle"
                                            aria-label="Ver detalle de la sucursal"
                                            @click="openDetail(branch)"
                                            class="btn-icon hover:!border-amber-200 hover:!bg-amber-50 hover:!text-amber-700"
                                        >
                                            <Eye :size="15" />
                                        </button>

                                        <button
                                            v-if="branch.company"
                                            type="button"
                                            title="Ver empresa"
                                            @click="goToCompany(branch)"
                                            class="btn-icon"
                                        >
                                            <Building2 :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Modificar sucursal"
                                            @click="openEdit(branch)"
                                            class="btn-icon"
                                        >
                                            <Pencil :size="15" />
                                        </button>

                                        <button
                                            v-if="branch.isActive"
                                            type="button"
                                            title="Desactivar sucursal"
                                            @click="deactivateBranch(branch)"
                                            class="btn-icon hover:!border-rose-200 hover:!bg-rose-50 hover:!text-rose-600"
                                        >
                                            <PowerOff :size="15" />
                                        </button>

                                        <button
                                            v-else
                                            type="button"
                                            title="Activar sucursal"
                                            @click="activateBranch(branch)"
                                            class="btn-icon hover:!border-emerald-200 hover:!bg-emerald-50 hover:!text-emerald-600"
                                        >
                                            <CircleCheck :size="15" />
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
                    v-else-if="store.branches.length === 0"
                    class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center"
                >
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 ring-1 ring-slate-100">
                        <Store :size="26" />
                    </div>
                    <p class="mt-4 text-sm font-bold text-slate-700">
                        No hay sucursales disponibles
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                        Ajusta los filtros o registra una nueva sucursal.
                    </p>
                    <button
                        type="button"
                        @click="openCreate"
                        class="btn btn-primary mt-5"
                    >
                        <Plus :size="15" />
                        Registrar sucursal
                    </button>
                </div>

                <template v-else>
                    <article
                        v-for="branch in store.branches"
                        :key="branch.id"
                        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft"
                    >
                        <div class="h-1 w-full bg-gradient-to-r from-brand-500 via-emerald-400 to-gold-400" />

                        <div class="p-4">
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex min-w-0 items-center gap-3">
                                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/20">
                                        <Store :size="19" />
                                    </div>
                                    <div class="min-w-0">
                                        <h3 class="break-words text-[13px] font-bold text-slate-800">
                                            {{ branch.name }}
                                        </h3>
                                        <p class="mt-0.5 text-[11px] text-slate-400">
                                            {{ branch.company?.tradeName || branch.company?.legalName || 'Empresa no disponible' }}
                                        </p>
                                    </div>
                                </div>

                                <StatusBadge
                                    :label="branch.isActive ? 'Activa' : 'Inactiva'"
                                    :tone="branch.isActive ? 'success' : 'danger'"
                                />
                            </div>

                            <div class="mt-3 flex items-center gap-1.5">
                                <span class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                                    {{ branch.code }}
                                </span>
                                <span
                                    v-if="branch.company"
                                    class="rounded-md bg-slate-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 ring-1 ring-slate-200/70"
                                >
                                    {{ branch.company.code }}
                                </span>
                            </div>

                            <div class="mt-3.5 space-y-2.5 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                                <div class="flex min-w-0 items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Mail :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ branch.email || 'Sin correo registrado' }}
                                    </span>
                                </div>

                                <div class="flex items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Phone :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ branch.phone || 'Sin teléfono registrado' }}
                                    </span>
                                </div>

                                <div class="flex items-start gap-2.5 text-[11.5px] text-slate-600">
                                    <MapPin :size="14" class="mt-0.5 shrink-0 text-slate-400" />
                                    <span class="line-clamp-2">
                                        {{ branch.address || 'Sin dirección registrada' }}
                                    </span>
                                </div>
                            </div>

                            <div class="mt-3.5 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    @click="openDetail(branch)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-amber-100 bg-amber-50/70 px-3 py-2.5 text-[11.5px] font-bold text-amber-700 transition hover:border-amber-200 hover:bg-amber-100 active:scale-[0.99]"
                                >
                                    <Eye :size="14" />
                                    Ver detalle
                                </button>

                                <button
                                    type="button"
                                    @click="openEdit(branch)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11.5px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-[0.99]"
                                >
                                    <Pencil :size="14" />
                                    Modificar
                                </button>
                            </div>

                            <div class="mt-2 flex gap-2">
                                <button
                                    v-if="branch.company"
                                    type="button"
                                    @click="goToCompany(branch)"
                                    class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2.5 text-[11.5px] font-bold text-sky-700 transition hover:border-sky-200 hover:bg-sky-100 active:scale-[0.99]"
                                >
                                    <Building2 :size="14" />
                                    Empresa
                                </button>

                                <button
                                    v-if="branch.isActive"
                                    type="button"
                                    aria-label="Desactivar sucursal"
                                    title="Desactivar sucursal"
                                    @click="deactivateBranch(branch)"
                                    class="flex items-center justify-center rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 active:scale-[0.99]"
                                >
                                    <PowerOff :size="14" />
                                </button>

                                <button
                                    v-else
                                    type="button"
                                    aria-label="Activar sucursal"
                                    title="Activar sucursal"
                                    @click="activateBranch(branch)"
                                    class="flex items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2.5 text-emerald-700 transition hover:border-emerald-200 hover:bg-emerald-100 active:scale-[0.99]"
                                >
                                    <CircleCheck :size="14" />
                                </button>
                            </div>
                        </div>
                    </article>
                </template>
            </div>

            <PaginationBar
                :page="store.page"
                :limit="store.limit"
                :total="store.total"
                :loading="store.loading"
                @change="changePage"
            />
        </section>

        <BranchFormModal
            :open="modalOpen"
            :branch="editingBranch"
            :saving="saving"
            :default-company-id="store.companyId"
            @close="modalOpen = false"
            @save="saveBranch"
        />

        <BranchDetailModal
            :open="detailOpen"
            :branch="detailBranch"
            :loading="detailLoading"
            @close="closeDetail"
            @edit="editFromDetail"
            @toggle-active="toggleFromDetail"
            @company="companyFromDetail"
        />
    </div>
</template>
