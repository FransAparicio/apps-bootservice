<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import Swal from 'sweetalert2';

import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Eye,
    ShieldCheck,
    AtSign,
    SlidersHorizontal,
    RotateCcw,
    Activity,
    Hash,
    Layers,
    ChevronRight,
    KeyRound,
    CalendarClock,
    LogIn,
    UserCog,
    UserX,
    UserCheck,
    MailCheck,
} from 'lucide-vue-next';

import { useUsersStore } from '../stores/users';
import UserFormModal from '../components/UserFormModal.vue';
import UserPasswordModal from '../components/UserPasswordModal.vue';
import UserDetailModal from '../components/UserDetailModal.vue';
import BaseInput from '../components/ui/BaseInput.vue';
import BaseSelect from '../components/ui/BaseSelect.vue';
import StatCard from '../components/ui/StatCard.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';
import PaginationBar from '../components/ui/PaginationBar.vue';

import { debounce } from '../utils/debounce';

import type { User, UserFormPayload } from '../types/user';
import type { SelectOption } from '../types/ui';

const store = useUsersStore();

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
const passwordModalOpen = ref(false);
const saving = ref(false);
const passwordSaving = ref(false);

const editingUser = ref<User | null>(null);
const passwordUser = ref<User | null>(null);

const detailOpen = ref(false);
const detailUser = ref<User | null>(null);
const detailLoading = ref(false);

const statusOptions: SelectOption[] = [
    { label: 'Todos los estados', value: '' },
    { label: 'Solo activos', value: true },
    { label: 'Solo inactivos', value: false },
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

function userInitials(user: User): string {
    const source = user.username || user.email;

    return source.trim().charAt(0).toUpperCase() || '?';
}

function formatDate(value: string | null): string {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function openCreate(): void {
    editingUser.value = null;
    modalOpen.value = true;
}

function openEdit(user: User): void {
    editingUser.value = user;
    modalOpen.value = true;
}

function openPassword(user: User): void {
    passwordUser.value = user;
    passwordModalOpen.value = true;
}

async function openDetail(user: User): Promise<void> {
    detailUser.value = user;
    detailOpen.value = true;
    detailLoading.value = true;

    try {
        detailUser.value = await store.getUser(user.id);
    } catch {
        // Se conserva la información del listado si falla el refresco.
    } finally {
        detailLoading.value = false;
    }
}

function closeDetail(): void {
    detailOpen.value = false;
    detailUser.value = null;
}

function editFromDetail(): void {
    const user = detailUser.value;

    closeDetail();

    if (user) {
        openEdit(user);
    }
}

function passwordFromDetail(): void {
    const user = detailUser.value;

    closeDetail();

    if (user) {
        openPassword(user);
    }
}

async function toggleFromDetail(): Promise<void> {
    const user = detailUser.value;

    if (!user) return;

    if (user.isActive) {
        await deactivateUser(user);
    } else {
        await activateUser(user);
    }

    try {
        detailUser.value = await store.getUser(user.id);
    } catch {
        // Si el refresco falla, mantenemos el estado previo.
    }
}

async function saveUser(payload: UserFormPayload): Promise<void> {
    saving.value = true;

    try {
        if (editingUser.value) {
            await store.updateUser(editingUser.value.id, {
                email: payload.email,
                username: payload.username,
            });

            await Swal.fire({
                icon: 'success',
                title: 'Cambios guardados',
                text: 'El usuario se actualizó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        } else {
            const password = payload.password;

            if (!password) {
                await Swal.fire({
                    icon: 'error',
                    title: 'Contraseña requerida',
                    text: 'Debes indicar una contraseña para registrar el usuario.',
                    confirmButtonColor: '#0c6444',
                });
                return;
            }

            await store.createUser({
                email: payload.email,
                username: payload.username,
                password,
            });

            await Swal.fire({
                icon: 'success',
                title: 'Usuario registrado',
                text: 'La cuenta se creó correctamente.',
                confirmButtonColor: '#0c6444',
            });
        }

        modalOpen.value = false;
        editingUser.value = null;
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

async function savePassword(password: string): Promise<void> {
    if (!passwordUser.value) return;

    passwordSaving.value = true;

    try {
        await store.changePassword(passwordUser.value.id, { password });

        await Swal.fire({
            icon: 'success',
            title: 'Contraseña actualizada',
            text: 'La nueva contraseña se aplicó correctamente.',
            confirmButtonColor: '#0c6444',
        });

        passwordModalOpen.value = false;
        passwordUser.value = null;
    } catch {
        await Swal.fire({
            icon: 'error',
            title: 'No se pudo actualizar',
            text: store.error || 'Ocurrió un error al procesar la solicitud.',
            confirmButtonColor: '#0c6444',
        });
    } finally {
        passwordSaving.value = false;
    }
}

async function deactivateUser(user: User): Promise<void> {
    const result = await Swal.fire({
        title: '¿Desactivar usuario?',
        text: `Se desactivará la cuenta ${user.email}. Sus datos históricos se conservarán.`,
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
        await store.deactivateUser(user.id);

        await Swal.fire({
            icon: 'success',
            title: 'Usuario desactivado',
            text: 'La cuenta fue desactivada correctamente.',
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

async function activateUser(user: User): Promise<void> {
    const result = await Swal.fire({
        title: '¿Activar usuario?',
        text: `Se activará nuevamente la cuenta ${user.email}.`,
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
        await store.activateUser(user.id);

        await Swal.fire({
            icon: 'success',
            title: 'Usuario activado',
            text: 'La cuenta fue activada correctamente.',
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
        await store.fetchUsers();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function changePage(newPage: number): Promise<void> {
    store.page = newPage;

    try {
        await store.fetchUsers();
    } catch {
        await Swal.fire('Error', store.error, 'error');
    }
}

async function refresh(): Promise<void> {
    try {
        await store.fetchUsers();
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
    store.search = '';

    try {
        await store.fetchUsers();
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
                    <ShieldCheck :size="22" />
                </div>

                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        <span>Administración</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span>Seguridad y accesos</span>
                        <ChevronRight :size="11" class="text-slate-300" />
                        <span class="text-brand-600">Usuarios</span>
                    </div>

                    <h1 class="mt-1.5 text-[1.6rem] font-extrabold tracking-tight text-slate-900 sm:text-[1.85rem]">
                        Gestión de usuarios
                    </h1>

                    <p class="mt-1 text-[12.5px] text-slate-500">
                        Administra cuentas, credenciales y estado de acceso al sistema.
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
                    Nuevo usuario
                </button>
            </div>
        </section>

        <!-- ================= INDICADORES ================= -->
        <section class="animate-fade-up grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style="animation-delay: 60ms">
            <StatCard
                label="Total de usuarios"
                :value="store.total"
                :icon="UserCog"
                tone="brand"
                hint="Cuentas activas e inactivas."
            />

            <StatCard
                label="Registros visibles"
                :value="store.users.length"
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
                            Busca por correo electrónico o nombre de usuario.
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
                    label="Buscar usuario"
                    :icon="Search"
                    type="search"
                    placeholder="Correo electrónico o nombre de usuario..."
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
                        <ShieldCheck :size="17" />
                    </div>
                    <div>
                        <h2 class="text-[13px] font-extrabold text-slate-900">
                            Listado de usuarios
                        </h2>
                        <p class="mt-0.5 text-[11px] text-slate-400">
                            Consulta y administra las cuentas del sistema.
                        </p>
                    </div>
                </div>

                <span class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                    {{ store.total }} usuarios
                </span>
            </div>

            <!-- TABLA ESCRITORIO -->
            <div class="hidden overflow-x-auto md:block">
                <table class="table-premium w-full min-w-[900px] text-left">
                    <thead>
                        <tr>
                            <th class="px-6 py-3.5">Usuario</th>
                            <th class="px-6 py-3.5">Nombre de usuario</th>
                            <th class="px-6 py-3.5">Seguridad</th>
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
                                            <div class="skeleton h-3 w-44" />
                                            <div class="skeleton h-2.5 w-28" />
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-3 w-28" />
                                        <div class="skeleton h-2.5 w-20" />
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="space-y-2">
                                        <div class="skeleton h-6 w-24 rounded-full" />
                                        <div class="skeleton h-2.5 w-32" />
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

                        <tr v-else-if="store.users.length === 0">
                            <td colspan="5" class="px-6 py-14 text-center">
                                <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 ring-1 ring-slate-100">
                                    <ShieldCheck :size="26" />
                                </div>
                                <p class="mt-4 text-sm font-bold text-slate-700">
                                    No se encontraron usuarios
                                </p>
                                <p class="mt-1 text-xs text-slate-400">
                                    Modifica los filtros o registra un nuevo usuario.
                                </p>
                                <button
                                    type="button"
                                    @click="openCreate"
                                    class="btn btn-primary mt-5"
                                >
                                    <Plus :size="15" />
                                    Registrar usuario
                                </button>
                            </td>
                        </tr>

                        <template v-else>
                            <tr
                                v-for="user in store.users"
                                :key="user.id"
                                class="group"
                            >
                                <td class="px-6 py-3.5">
                                    <div class="flex items-center gap-3">
                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/20">
                                            {{ userInitials(user) }}
                                        </div>
                                        <div class="min-w-0">
                                            <p class="truncate text-[13px] font-bold text-slate-800">
                                                {{ user.email }}
                                            </p>
                                            <p class="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-slate-400">
                                                <CalendarClock :size="10" class="shrink-0" />
                                                Creado {{ formatDate(user.createdAt) }}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-3.5">
                                    <p class="flex items-center gap-1.5 text-[12.5px] font-bold text-slate-700">
                                        <AtSign :size="12" class="text-slate-400" />
                                        {{ user.username || 'Sin usuario' }}
                                    </p>
                                    <p class="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                        Identificador de acceso
                                    </p>
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="user.emailVerifiedAt ? 'Correo verificado' : 'Correo pendiente'"
                                        :tone="user.emailVerifiedAt ? 'success' : 'warning'"
                                        :dot="false"
                                    />
                                    <p class="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                                        <LogIn :size="11" class="shrink-0" />
                                        {{ user.lastLoginAt ? `Último acceso: ${formatDate(user.lastLoginAt)}` : 'Sin inicio de sesión' }}
                                    </p>
                                </td>

                                <td class="px-6 py-3.5">
                                    <StatusBadge
                                        :label="user.isActive ? 'Activo' : 'Inactivo'"
                                        :tone="user.isActive ? 'success' : 'danger'"
                                    />
                                </td>

                                <td class="px-6 py-3.5">
                                    <div class="flex justify-end gap-1.5">
                                        <button
                                            type="button"
                                            title="Ver detalle"
                                            aria-label="Ver detalle del usuario"
                                            @click="openDetail(user)"
                                            class="btn-icon hover:!border-sky-200 hover:!bg-sky-50 hover:!text-sky-700"
                                        >
                                            <Eye :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Modificar usuario"
                                            @click="openEdit(user)"
                                            class="btn-icon"
                                        >
                                            <Pencil :size="15" />
                                        </button>

                                        <button
                                            type="button"
                                            title="Cambiar contraseña"
                                            @click="openPassword(user)"
                                            class="btn-icon hover:!border-amber-200 hover:!bg-amber-50 hover:!text-amber-600"
                                        >
                                            <KeyRound :size="15" />
                                        </button>

                                        <button
                                            v-if="user.isActive"
                                            type="button"
                                            title="Desactivar usuario"
                                            @click="deactivateUser(user)"
                                            class="btn-icon hover:!border-rose-200 hover:!bg-rose-50 hover:!text-rose-600"
                                        >
                                            <UserX :size="15" />
                                        </button>

                                        <button
                                            v-else
                                            type="button"
                                            title="Activar usuario"
                                            @click="activateUser(user)"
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
                    v-else-if="store.users.length === 0"
                    class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center"
                >
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 ring-1 ring-slate-100">
                        <ShieldCheck :size="26" />
                    </div>
                    <p class="mt-4 text-sm font-bold text-slate-700">
                        No hay usuarios disponibles
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                        Ajusta los filtros o registra un nuevo usuario.
                    </p>
                    <button
                        type="button"
                        @click="openCreate"
                        class="btn btn-primary mt-5"
                    >
                        <Plus :size="15" />
                        Registrar usuario
                    </button>
                </div>

                <template v-else>
                    <article
                        v-for="user in store.users"
                        :key="user.id"
                        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft"
                    >
                        <div class="h-1 w-full bg-gradient-to-r from-brand-500 via-emerald-400 to-gold-400" />

                        <div class="p-4">
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex min-w-0 items-center gap-3">
                                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/20">
                                        {{ userInitials(user) }}
                                    </div>
                                    <div class="min-w-0">
                                        <h3 class="break-words text-[13px] font-bold text-slate-800">
                                            {{ user.email }}
                                        </h3>
                                        <p class="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                                            <AtSign :size="10" />
                                            {{ user.username || 'Sin nombre de usuario' }}
                                        </p>
                                    </div>
                                </div>

                                <StatusBadge
                                    :label="user.isActive ? 'Activo' : 'Inactivo'"
                                    :tone="user.isActive ? 'success' : 'danger'"
                                />
                            </div>

                            <div class="mt-4 space-y-2.5 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="flex items-center gap-2 text-[11.5px] text-slate-500">
                                        <MailCheck :size="14" class="shrink-0 text-slate-400" />
                                        Verificación
                                    </span>
                                    <StatusBadge
                                        :label="user.emailVerifiedAt ? 'Verificado' : 'Pendiente'"
                                        :tone="user.emailVerifiedAt ? 'success' : 'warning'"
                                        :dot="false"
                                    />
                                </div>

                                <div class="flex min-w-0 items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <LogIn :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        {{ user.lastLoginAt ? `Último acceso: ${formatDate(user.lastLoginAt)}` : 'Sin inicio de sesión' }}
                                    </span>
                                </div>

                                <div class="flex min-w-0 items-center gap-2.5 text-[11.5px] text-slate-600">
                                    <CalendarClock :size="14" class="shrink-0 text-slate-400" />
                                    <span class="truncate">
                                        Creado {{ formatDate(user.createdAt) }}
                                    </span>
                                </div>
                            </div>

                            <div class="mt-3.5 grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    @click="openDetail(user)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2.5 text-[11.5px] font-bold text-sky-700 transition hover:border-sky-200 hover:bg-sky-100 active:scale-[0.99]"
                                >
                                    <Eye :size="14" />
                                    Ver detalle
                                </button>

                                <button
                                    type="button"
                                    @click="openEdit(user)"
                                    class="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11.5px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 active:scale-[0.99]"
                                >
                                    <Pencil :size="14" />
                                    Modificar
                                </button>
                            </div>

                            <div class="mt-2 flex gap-2">
                                <button
                                    type="button"
                                    @click="openPassword(user)"
                                    class="flex flex-1 items-center justify-center gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2.5 text-[11.5px] font-bold text-amber-700 transition hover:border-amber-200 hover:bg-amber-100 active:scale-[0.99]"
                                >
                                    <KeyRound :size="14" />
                                    Contraseña
                                </button>

                                <button
                                    v-if="user.isActive"
                                    type="button"
                                    aria-label="Desactivar usuario"
                                    title="Desactivar usuario"
                                    @click="deactivateUser(user)"
                                    class="flex items-center justify-center rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 active:scale-[0.99]"
                                >
                                    <UserX :size="14" />
                                </button>

                                <button
                                    v-else
                                    type="button"
                                    aria-label="Activar usuario"
                                    title="Activar usuario"
                                    @click="activateUser(user)"
                                    class="flex items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2.5 text-emerald-700 transition hover:border-emerald-200 hover:bg-emerald-100 active:scale-[0.99]"
                                >
                                    <UserCheck :size="14" />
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

        <UserFormModal
            :open="modalOpen"
            :user="editingUser"
            :saving="saving"
            @close="modalOpen = false"
            @save="saveUser"
        />

        <UserPasswordModal
            :open="passwordModalOpen"
            :user="passwordUser"
            :saving="passwordSaving"
            @close="passwordModalOpen = false"
            @save="savePassword"
        />

        <UserDetailModal
            :open="detailOpen"
            :user="detailUser"
            :loading="detailLoading"
            @close="closeDetail"
            @edit="editFromDetail"
            @toggle-active="toggleFromDetail"
            @password="passwordFromDetail"
        />
    </div>
</template>
