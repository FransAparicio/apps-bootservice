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
    Building2,
    Mail,
    Phone,
    MapPin,
    SlidersHorizontal,
    RotateCcw,
    Activity,
    Hash,
    ReceiptText,
    Store,
    ChevronRight,
    PowerOff,
    CircleCheck,
    Layers,
} from 'lucide-vue-next';

import { useCompaniesStore } from '../stores/companies';
import CompanyFormModal from '../components/CompanyFormModal.vue';
import CompanyDetailModal from '../components/CompanyDetailModal.vue';
import BaseInput from '../components/ui/BaseInput.vue';
import BaseSelect from '../components/ui/BaseSelect.vue';
import StatCard from '../components/ui/StatCard.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';
import PaginationBar from '../components/ui/PaginationBar.vue';

import { debounce } from '../utils/debounce';

import type { Company, CompanyPayload } from '../types/company';
import type { Branch } from '../types/branch';
import type { SelectOption } from '../types/ui';

const store = useCompaniesStore();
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
const editingCompany = ref<Company | null>(null);

const detailOpen = ref(false);
const detailCompany = ref<Company | null>(null);
const detailBranches = ref<Branch[]>([]);
const detailLoading = ref(false);

const statusOptions: SelectOption[] = [
    { label: 'Todos los estados', value: '' },
    { label: 'Solo activas', value: true },
    { label: 'Solo inactivas', value: false },
];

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
            store.isActive !== '' ? String(store.isActive) : '',
        ].filter(Boolean).length,
);

function openCreate(): void {
    editingCompany.value = null;
    modalOpen.value = true;
}

function openEdit(company: Company): void {
    editingCompany.value = company;
    modalOpen.value = true;
}

function goToBranches(company: Company): void {
    void router.push({
        path: '/branches',
        query: { companyId: company.id },
    });
}

async function openDetail(company: Company): Promise<void> {
    detailCompany.value = company;
    detailBranches.value = [];
    detailOpen.value = true;
    detailLoading.value = true;

    const [companyResult, branchesResult] = await Promise.allSettled([
        store.getCompany(company.id),
        store.getCompanyBranches(company.id),
    ]);

    if (companyResult.status === 'fulfilled') {
        detailCompany.value = companyResult.value;
    }

    detailBranches.value =
        branchesResult.status === 'fulfilled' ? branchesResult.value : [];

    detailLoading.value = false;
}

function closeDetail(): void {
    detailOpen.value = false;
    detailCompany.value = null;
    detailBranches.value = [];
}

function editFromDetail(): void {
    const company = detailCompany.value;

    closeDetail();

    if (company) {
        openEdit(company);
    }
}

function branchesFromDetail(): void {
    const company = detailCompany.value;

    closeDetail();

    if (company) {
        goToBranches(company);
    }
}

async function toggleFromDetail(): Promise<void> {
    const company = detailCompany.value;

    if (!company) return;

    if (company.isActive) {
        await deactivateCompany(company);
    } else {
        await activateCompany(company);
    }

    try {
        detailCompany.value = await store.getCompany(company.id);
    } catch {
        // Si el refresco falla, mantenemos el estado previo.
    }
}

async function saveCompany(payload: CompanyPayload): Promise<void> {
    saving.value = true;

    try {
        if (editingCompany.value) {
            await store.updateCompany(editingCompany.value.id, payload);

            await Swal.fire({
                icon: 'success',
                title: 'Cambios guardados',
                text: 'La empresa se actualizó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        } else {
            await store.createCompany(payload);

            await Swal.fire({
                icon: 'success',
                title: 'Empresa registrada',
                text: 'La empresa se creó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        }

        modalOpen.value = false;
        editingCompany.value = null;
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

async function deactivateCompany(company: Company): Promise<void> {
    const result = await Swal.fire({
        title: '¿Desactivar empresa?',
        text: `Se desactivará ${company.legalName}. Sus datos y los de sus sucursales se conservarán.`,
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
        await store.deactivateCompany(company.id);

        await Swal.fire({
            icon: 'success',
            title: 'Empresa desactivada',
            text: 'La empresa fue desactivada correctamente.',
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

async function activateCompany(company: Company): Promise<void> {
    const result = await Swal.fire({
        title: '¿Activar empresa?',
        text: `Se activará nuevamente ${company.legalName}. Sus sucursales conservarán su estado actual.`,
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
        await store.activateCompany(company.id);

        await Swal.fire({
            icon: 'success',
            title: 'Empresa activada',
            text: 'La empresa fue activada correctamente.',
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
        await store.fetchCompanies();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function changePage(newPage: number): Promise<void> {
    store.page = newPage;

    try {
        await store.fetchCompanies();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function refresh(): Promise<void> {
    try {
        await store.fetchCompanies();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function clearFilters(): Promise<void> {
    store.search = '';
    store.isActive = '';
    store.page = 1;
    await refresh();
}

onMounted(async () => {
    store.page = 1;
    store.limit = 5;
    store.isActive = '';
    store.search =
        typeof route.query.search === 'string' ? route.query.search : '';

    try {
        await store.fetchCompanies();
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: store.error,
            confirmButtonColor: '#0c6444',
        });
    }
});

watch(
    () => route.query.search,
    (value) => {
        const next = typeof value === 'string' ? value : '';

        if (next === store.search) return;

        store.search = next;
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
                    <Building2 :size="22" />
                </div>

                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        <span>Administración</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span>Núcleo del sistema</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span class="text-brand-600">Empresas</span>
                    </div>

                    <h1 class="mt-1.5 text-[1.6rem] font-extrabold tracking-tight text-slate-900 sm:text-[1.85rem]">
                        Gestión de empresas
                    </h1>

                    <p class="mt-1 text-[12.5px] text-slate-500">
                        Administra las organizaciones y su información corporativa.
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
                    Nueva empresa
                </button>
            </div>
        </section>

        <!-- ================= INDICADORES ================= -->
        <section class="animate-fade-up grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style="animation-delay: 60ms">
            <StatCard
                label="Total de empresas"
                :value="store.total"
                :icon="Building2"
                tone="brand"
                hint="Organizaciones activas e inactivas."
            />

            <StatCard
                label="Registros visibles"
                :value="store.companies.length"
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
                            Busca por código, razón social, nombre comercial o NIT.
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

            <div class="grid gap-4 p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <BaseInput
                    v-model="store.search"
                    label="Buscar empresa"
                    :icon="Search"
                    type="search"
                    placeholder="Código, razón social, NIT o correo..."
                    autocomplete="off"
                    @update:model-value="searchNow"
                    @keyup.enter="submitSearch"
                />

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
                        <Building2 :size="17" />
                    </div>
                    <div>
                        <h2 class="text-[13px] font-extrabold text-slate-900">
                            Listado de empresas
                        </h2>
                        <p class="mt-0.5 text-[11px] text-slate-400">
                            Consulta y administra las organizaciones.
                        </p>
                    </div>
                </div>

                <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                    {{ store.total }} empresas
                </span>
            </div>

            <!-- TABLA ESCRITORIO -->
            <div class="hidden overflow-x-auto md:block">
                <table class="table-premium w-full min-w-[880px] text-left">
                    <thead>
                        <tr>
                            <th class="px-6 py-3.5">Empresa</th>
                            <th class="px-6 py-3.5">Identificación</th>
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
                                            <div class="skeleton h-3 w-40" />
                                            <div class="skeleton h-2.5 w-24" />
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-3 w-24" />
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
                                        <div class="skeleton h-9 w-9 rounded-lg" />
                                    </div>
                                </td>
                            </tr>
                        </template>

                        <tr v-else-if="store.companies.length === 0">
                            <td colspan="5" class="px-6 py-14 text-center">
                                <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 ring-1 ring-slate-100">
                                    <Building2 :size="26" />
                                </div>
                                <p class="mt-4 text-sm font-bold text-slate-700">
                                    No se encontraron empresas
                                </p>
                                <p class="mt-1 text-xs text-slate-400">
                                    Modifica los filtros o registra una nueva empresa.
                                </p>
                                <button
                                    type="button"
                                    @click="openCreate"
                                    class="btn btn-primary mt-5"
                                >
                                    <Plus :size="15" />
                                    Registrar empresa
                                </button>
                            </td>
                        </tr>

                        <template v-else>
                            <tr
                                v-for="company in store.companies"
                                :key="company.id"
                                class="group"
                            >
                                <td class="px-6 py-3.5">
                                    <div class="flex items-center gap-3">
                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/20">
                                            <Building2 :size="18" />
                                        </div>
                                        <div class="min-w-0">
                                            <p class="truncate text-[13px] font-bold text-slate-800">
                                                {{ company.legalName }}
                                            </p>
                                            <div class="mt-1 flex items-center gap-1.5">
                                                <span class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                                                    {{ company.code }}
                                                </span>
                                                <span
                                                    v-if="company.tradeName"
                                                    class="truncate text-[11px] text-slate-400"
                                                >
                                                    {{ company.tradeName }}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <p class="flex items-center gap-1.5 text-[12.5px] font-bold text-slate-700">
                                        <ReceiptText :size="12" class="text-slate-400" />
                                        {{ company.taxId || 'Sin NIT' }}
                                    </p>
                                    <p class="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                        Registro fiscal
                                    </p>
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="space-y-1">
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-600">
                                            <Mail :size="12" class="text-slate-400" />
                                            {{ company.email || 'Sin correo' }}
                                        </p>
                                        <p class="flex items-center gap-2 text-[11.5px] text-slate-500">
                                            <Phone :size="12" class="text-slate-400" />
                                            {{ company.phone || 'Sin teléfono' }}
                                        </p>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="company.isActive ? 'Activa' : 'Inactiva'"
                                        :tone="company.isActive ? 'success' : 'danger'"
                                    />
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="flex justify-end gap-1.5">
                                        <button
                                            type="button"
                                            title="Ver detalle"
                                            aria-label="Ver detalle de la empresa"
                                            @click="openDetail(company)"
                                            class="btn-icon hover:!border-violet-200 hover:!bg-violet-50 hover:!text-violet-700"
                                        >
                                            <Eye :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Ver sucursales"
                                            @click="goToBranches(company)"
                                            class="btn-icon"
                                        >
                                            <Store :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Modificar empresa"
                                            @click="openEdit(company)"
                                            class="btn-icon"
                                        >
                                            <Pencil :size="15" />
                                        </button>

                                        <button
                                            v-if="company.isActive"
                                            type="button"
                                            title="Desactivar empresa"
                                            @click="deactivateCompany(company)"
                                            class="btn-icon hover:!border-rose-200 hover:!bg-rose-50 hover:!text-rose-600"
                                        >
                                            <PowerOff :size="15" />
                                        </button>

                                        <button
                                            v-else
                                            type="button"
                                            title="Activar empresa"
                                            @click="activateCompany(company)"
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
                    v-else-if="store.companies.length === 0"
                    class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center"
                >
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 ring-1 ring-slate-100">
                        <Building2 :size="26" />
                    </div>
                    <p class="mt-4 text-sm font-bold text-slate-700">
                        No hay empresas disponibles
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                        Ajusta los filtros o registra una nueva empresa.
                    </p>
                    <button
                        type="button"
                        @click="openCreate"
                        class="btn btn-primary mt-5"
                    >
                        <Plus :size="15" />
                        Registrar empresa
                    </button>
                </div>

                <template v-else>
                    <article
                        v-for="company in store.companies"
                        :key="company.id"
                        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft"
                    >
                        <div class="h-1 w-full bg-gradient-to-r from-brand-500 via-emerald-400 to-gold-400" />

                        <div class="p-4">
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex min-w-0 items-center gap-3">
                                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/20">
                                        <Building2 :size="19" />
                                    </div>
                                    <div class="min-w-0">
                                        <h3 class="break-words text-[13px] font-bold text-slate-800">
                                            {{ company.legalName }}
                                        </h3>
                                        <p class="mt-0.5 text-[11px] text-slate-400">
                                            {{ company.tradeName || 'Sin nombre comercial' }}
                                        </p>
                                    </div>
                                </div>

                                <StatusBadge
                                    :label="company.isActive ? 'Activa' : 'Inactiva'"
                                    :tone="company.isActive ? 'success' : 'danger'"
                                />
                            </div>

                            <div class="mt-3 flex items-center gap-1.5">
                                <span class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                                    {{ company.code }}
                                </span>
                                <span class="rounded-md bg-slate-50 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-500 ring-1 ring-slate-200/70">
                                    NIT: {{ company.taxId || 'N/A' }}
                                </span>
                            </div>

                            <div class="mt-3.5 space-y-2.5 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                                <div class="flex min-w-0 items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Mail :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ company.email || 'Sin correo registrado' }}
                                    </span>
                                </div>

                                <div class="flex items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <Phone :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ company.phone || 'Sin teléfono registrado' }}
                                    </span>
                                </div>

                                <div class="flex items-start gap-2.5 text-[11.5px] text-slate-600">
                                    <MapPin :size="14" class="mt-0.5 shrink-0 text-slate-400" />
                                    <span class="line-clamp-2">
                                        {{ company.address || 'Sin dirección registrada' }}
                                    </span>
                                </div>
                            </div>

                            <div class="mt-3.5 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    @click="openDetail(company)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-violet-100 bg-violet-50/70 px-3 py-2.5 text-[11.5px] font-bold text-violet-700 transition hover:border-violet-200 hover:bg-violet-100 active:scale-[0.99]"
                                >
                                    <Eye :size="14" />
                                    Ver detalle
                                </button>

                                <button
                                    type="button"
                                    @click="openEdit(company)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11.5px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-[0.99]"
                                >
                                    <Pencil :size="14" />
                                    Modificar
                                </button>
                            </div>

                            <div class="mt-2 flex gap-2">
                                <button
                                    type="button"
                                    @click="goToBranches(company)"
                                    class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-brand-100 bg-brand-50/70 px-3 py-2.5 text-[11.5px] font-bold text-brand-700 transition hover:border-brand-200 hover:bg-brand-100 active:scale-[0.99]"
                                >
                                    <Store :size="14" />
                                    Sucursales
                                </button>

                                <button
                                    v-if="company.isActive"
                                    type="button"
                                    aria-label="Desactivar empresa"
                                    title="Desactivar empresa"
                                    @click="deactivateCompany(company)"
                                    class="flex items-center justify-center rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 active:scale-[0.99]"
                                >
                                    <PowerOff :size="14" />
                                </button>

                                <button
                                    v-else
                                    type="button"
                                    aria-label="Activar empresa"
                                    title="Activar empresa"
                                    @click="activateCompany(company)"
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

        <CompanyFormModal
            :open="modalOpen"
            :company="editingCompany"
            :saving="saving"
            @close="modalOpen = false"
            @save="saveCompany"
        />

        <CompanyDetailModal
            :open="detailOpen"
            :company="detailCompany"
            :branches="detailBranches"
            :loading="detailLoading"
            @close="closeDetail"
            @edit="editFromDetail"
            @toggle-active="toggleFromDetail"
            @branches="branchesFromDetail"
        />
    </div>
</template>
