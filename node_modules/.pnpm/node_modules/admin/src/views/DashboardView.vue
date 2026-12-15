<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
    Users,
    Server,
    ArrowRight,
    UserPlus,
    Mail,
    RefreshCw,
    Database,
    Layers,
    ChevronRight,
    Clock,
    BookOpen,
    Sparkles,
    Phone,
    Building2,
    Store,
    UserCog,
} from 'lucide-vue-next';

import { usePersonsStore } from '../stores/persons';
import { useCompaniesStore } from '../stores/companies';
import { useBranchesStore } from '../stores/branches';
import { useUsersStore } from '../stores/users';
import StatCard from '../components/ui/StatCard.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';

import type { Person } from '../types/person';

const store = usePersonsStore();
const companiesStore = useCompaniesStore();
const branchesStore = useBranchesStore();
const usersStore = useUsersStore();
const router = useRouter();

const apiOnline = ref(false);
const lastSync = ref('—');

const docsUrl = computed(() => {
    const raw = import.meta.env.VITE_API_URL as string | undefined;

    if (!raw) return 'http://localhost:3000/docs';

    try {
        return `${new URL(raw).origin}/docs`;
    } catch {
        return 'http://localhost:3000/docs';
    }
});

const lastSyncLabel = computed(() => {
    if (lastSync.value === '—') return 'Sincronizando…';

    return `${lastSync.value} · hace un momento`;
});

function personName(person: Person): string {
    if (person.personType === 'LEGAL') {
        return person.businessName || 'Sin razón social';
    }

    return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim() || 'Sin nombre';
}

function initials(person: Person): string {
    const name = personName(person).trim();

    return name.charAt(0).toUpperCase() || '?';
}

async function loadDashboard(): Promise<void> {
    store.page = 1;
    store.limit = 5;

    companiesStore.page = 1;
    companiesStore.limit = 1;
    companiesStore.search = '';
    companiesStore.isActive = '';

    branchesStore.page = 1;
    branchesStore.limit = 1;
    branchesStore.search = '';
    branchesStore.companyId = '';
    branchesStore.isActive = '';

    usersStore.page = 1;
    usersStore.limit = 1;
    usersStore.search = '';
    usersStore.isActive = '';

    const results = await Promise.allSettled([
        store.fetchPersons(),
        companiesStore.fetchCompanies(),
        branchesStore.fetchBranches(),
        usersStore.fetchUsers(),
    ]);

    apiOnline.value = results[0]?.status === 'fulfilled';

    if (apiOnline.value) {
        lastSync.value = new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date());
    }
}

onMounted(loadDashboard);
</script>

<template>
    <div class="space-y-7">
        <!-- ================= HERO ================= -->
        <section class="hero-mesh animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 text-white shadow-[0_40px_80px_-48px_rgba(4,36,26,0.9)]">
            <div class="hero-grid absolute inset-0" aria-hidden="true" />

            <div
                class="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border-[42px] border-white/[0.045]"
                aria-hidden="true"
            />
            <div
                class="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full border-[30px] border-gold-400/[0.07]"
                aria-hidden="true"
            />

            <div class="relative z-10 grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-11">
                <div class="max-w-xl">
                    <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[9.5px] font-extrabold tracking-[0.18em] text-brand-100 backdrop-blur-sm">
                        <span class="h-1.5 w-1.5 rounded-full bg-gold-400 shadow-[0_0_10px_rgba(232,191,94,0.9)]" />
                        BOOTSERVICE ERP
                    </span>

                    <h1 class="mt-5 text-[1.65rem] font-extrabold leading-[1.15] tracking-tight sm:text-3xl lg:text-[2.45rem]">
                        Bienvenido a tu
                        <span class="bg-gradient-to-r from-brand-200 via-emerald-200 to-gold-300 bg-clip-text text-transparent">
                            sistema de gestión
                        </span>
                    </h1>

                    <p class="mt-4 max-w-lg text-[13px] leading-6 text-white/65 sm:text-sm sm:leading-7">
                        Administra tu organización, personas y operaciones desde una
                        plataforma centralizada, segura y diseñada para crecer contigo.
                    </p>

                    <div class="mt-6 flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            @click="router.push('/persons')"
                            class="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-[13px] font-extrabold text-brand-900 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-brand-50"
                        >
                            <Users :size="17" />
                            Gestionar personas
                            <ArrowRight :size="15" class="transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>

                        <button
                            type="button"
                            :disabled="store.loading"
                            @click="loadDashboard"
                            class="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-5 py-2.5 text-[13px] font-bold text-white/85 backdrop-blur-sm transition hover:border-white/25 hover:bg-white/[0.12] hover:text-white disabled:opacity-60"
                        >
                            <RefreshCw
                                :size="16"
                                :class="store.loading ? 'animate-spin' : ''"
                            />
                            Actualizar datos
                        </button>
                    </div>

                    <div class="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] font-semibold text-white/45">
                        <span class="flex items-center gap-1.5">
                            <span
                                class="h-1.5 w-1.5 rounded-full"
                                :class="apiOnline ? 'bg-emerald-400' : 'bg-rose-400'"
                            />
                            API {{ apiOnline ? 'conectada' : 'sin conexión' }}
                        </span>
                        <span class="flex items-center gap-1.5">
                            <Database :size="12" />
                            PostgreSQL
                        </span>
                        <span class="flex items-center gap-1.5">
                            <Layers :size="12" />
                            NestJS REST
                        </span>
                    </div>
                </div>

                <!-- Panel de estado -->
                <div class="glass-panel rounded-2xl p-4 shadow-2xl shadow-black/20 sm:p-5">
                    <div class="flex items-center justify-between">
                        <p class="text-[9px] font-extrabold uppercase tracking-[0.18em] text-white/45">
                            Estado del sistema
                        </p>
                        <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold text-emerald-200">
                            <span class="relative flex h-1.5 w-1.5">
                                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300/70" />
                                <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
                            </span>
                            En línea
                        </span>
                    </div>

                    <div class="relative mx-auto my-5 flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
                        <span class="absolute inset-0 rounded-full border border-white/10" />
                        <span class="absolute inset-[-14px] rounded-full border border-dashed border-white/[0.08]" />
                        <div class="absolute inset-0 rounded-full bg-brand-400/10 blur-2xl" />
                        <img
                            src="/images/bootservice-logo.webp"
                            alt="BootService"
                            class="relative h-full w-full rounded-full object-contain p-3 drop-shadow-2xl"
                        />
                    </div>

                    <div class="space-y-2">
                        <div class="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.05] px-3 py-2">
                            <span class="flex items-center gap-2 text-[11px] text-white/60">
                                <Server :size="13" class="text-brand-200" />
                                Servicio API
                            </span>
                            <span
                                class="text-[10px] font-bold"
                                :class="apiOnline ? 'text-emerald-300' : 'text-rose-300'"
                            >
                                {{ apiOnline ? 'Operativo' : 'Caído' }}
                            </span>
                        </div>

                        <div class="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.05] px-3 py-2">
                            <span class="flex items-center gap-2 text-[11px] text-white/60">
                                <Database :size="13" class="text-sky-300" />
                                Base de datos
                            </span>
                            <span class="text-[10px] font-bold text-emerald-300">
                                PostgreSQL
                            </span>
                        </div>

                        <div class="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.05] px-3 py-2">
                            <span class="flex items-center gap-2 text-[11px] text-white/60">
                                <Clock :size="13" class="text-gold-300" />
                                Última sincronización
                            </span>
                            <span class="text-[10px] font-bold text-white/75">
                                {{ lastSync }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ================= INDICADORES ================= -->
        <section class="animate-fade-up" style="animation-delay: 80ms">
            <div class="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <p class="section-eyebrow">Resumen general</p>
                    <h2 class="mt-2 text-lg font-extrabold tracking-tight text-slate-900">
                        Tu operación en un vistazo
                    </h2>
                    <p class="mt-1 text-xs text-slate-500">
                        Información obtenida en tiempo real de los servicios del sistema.
                    </p>
                </div>

                <StatusBadge
                    :label="apiOnline ? 'Datos sincronizados' : 'Sin conexión con la API'"
                    :tone="apiOnline ? 'success' : 'danger'"
                />
            </div>

            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                <StatCard
                    label="Personas registradas"
                    :value="store.total"
                    :icon="Users"
                    tone="brand"
                    hint="Total informado por la API."
                    badge="M01"
                />

                <StatCard
                    label="Empresas registradas"
                    :value="companiesStore.total"
                    :icon="Building2"
                    tone="violet"
                    hint="Organizaciones en el sistema."
                    badge="M02"
                />

                <StatCard
                    label="Sucursales registradas"
                    :value="branchesStore.total"
                    :icon="Store"
                    tone="amber"
                    hint="Puntos operativos de las empresas."
                    badge="M03"
                />

                <StatCard
                    label="Usuarios registrados"
                    :value="usersStore.total"
                    :icon="UserCog"
                    tone="sky"
                    hint="Cuentas de acceso al sistema."
                    badge="M04"
                />

                <StatCard
                    label="Estado de la API"
                    :value="apiOnline ? 'Operativa' : 'Desconectada'"
                    :icon="Server"
                    :tone="apiOnline ? 'brand' : 'rose'"
                    hint="Servicio NestJS · PostgreSQL."
                    :badge="apiOnline ? 'Conectada' : 'Offline'"
                    :badge-tone="apiOnline ? 'success' : 'danger'"
                />
            </div>
        </section>

        <!-- ================= DETALLE ================= -->
        <section class="grid gap-5 lg:grid-cols-3">
            <!-- Personas recientes -->
            <article class="card animate-fade-up overflow-hidden lg:col-span-2" style="animation-delay: 140ms">
                <div class="card-header-gradient flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div class="flex min-w-0 items-center gap-3">
                        <div class="icon-tile h-10 w-10 shrink-0">
                            <Users :size="19" />
                        </div>
                        <div class="min-w-0">
                            <h2 class="truncate text-sm font-extrabold text-slate-900">
                                Personas recientes
                            </h2>
                            <p class="mt-0.5 text-[11px] text-slate-400">
                                Últimos registros devueltos por la API.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        @click="router.push('/persons')"
                        class="group inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                        Ver todas
                        <ArrowRight :size="13" class="transition-transform group-hover:translate-x-0.5" />
                    </button>
                </div>

                <!-- Cargando -->
                <div v-if="store.loading" class="space-y-3 p-5 sm:p-6">
                    <div v-for="index in 4" :key="index" class="flex items-center gap-3">
                        <div class="skeleton h-10 w-10 rounded-xl" />
                        <div class="flex-1 space-y-2">
                            <div class="skeleton h-3 w-2/5" />
                            <div class="skeleton h-2.5 w-1/3" />
                        </div>
                        <div class="skeleton h-5 w-16 rounded-full" />
                    </div>
                </div>

                <!-- Vacío -->
                <div v-else-if="store.persons.length === 0" class="px-6 py-12 text-center">
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300 ring-1 ring-slate-100">
                        <Users :size="26" />
                    </div>
                    <p class="mt-4 text-sm font-bold text-slate-700">
                        Todavía no hay personas registradas
                    </p>
                    <p class="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-400">
                        Cuando registres personas, aparecerán aquí con su información de contacto.
                    </p>
                    <button
                        type="button"
                        @click="router.push('/persons')"
                        class="btn btn-primary mt-5"
                    >
                        <UserPlus :size="16" />
                        Registrar primera persona
                    </button>
                </div>

                <!-- Lista -->
                <div v-else class="divide-y divide-slate-100">
                    <button
                        v-for="person in store.persons.slice(0, 5)"
                        :key="person.id"
                        type="button"
                        @click="router.push('/persons')"
                        class="group flex min-w-0 w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-brand-50/50 sm:px-6"
                    >
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/20">
                                {{ initials(person) }}
                            </div>

                            <div class="min-w-0">
                                <p class="truncate text-[13px] font-bold text-slate-800">
                                    {{ personName(person) }}
                                </p>
                                <div class="mt-0.5 flex min-w-0 items-center gap-3 text-[11px] text-slate-400">
                                    <span class="flex min-w-0 items-center gap-1.5">
                                        <Mail :size="11" class="shrink-0" />
                                        <span class="truncate">{{ person.email || 'Sin correo' }}</span>
                                    </span>
                                    <span class="hidden items-center gap-1.5 sm:flex">
                                        <Phone :size="11" class="shrink-0" />
                                        {{ person.phone || 'Sin teléfono' }}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div class="flex shrink-0 items-center gap-2">
                            <StatusBadge
                                class="hidden sm:inline-flex"
                                :label="person.personType === 'NATURAL' ? 'Natural' : 'Jurídica'"
                                :tone="person.personType === 'NATURAL' ? 'info' : 'violet'"
                                :dot="false"
                            />
                            <StatusBadge
                                :label="person.isActive ? 'Activo' : 'Inactivo'"
                                :tone="person.isActive ? 'success' : 'danger'"
                                :dot="false"
                            />
                            <ChevronRight
                                :size="15"
                                class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500"
                            />
                        </div>
                    </button>
                </div>
            </article>

            <!-- Columna lateral -->
            <div class="animate-fade-up space-y-5" style="animation-delay: 200ms">
                <article class="card overflow-hidden">
                    <div class="card-header-gradient flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                        <Sparkles :size="16" class="text-gold-500" />
                        <h2 class="text-sm font-extrabold text-slate-900">
                            Accesos rápidos
                        </h2>
                    </div>

                    <div class="space-y-2 p-4">
                        <button
                            type="button"
                            @click="router.push('/persons')"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50/40 hover:shadow-md"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                                <UserPlus :size="17" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Gestionar personas
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    Altas, edición y bajas
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
                        </button>

                        <button
                            type="button"
                            @click="router.push('/companies')"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50/40 hover:shadow-md"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700 transition group-hover:bg-violet-600 group-hover:text-white">
                                <Building2 :size="17" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Gestionar empresas
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    {{ companiesStore.total }} empresas registradas
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-500" />
                        </button>

                        <button
                            type="button"
                            @click="router.push('/branches')"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/40 hover:shadow-md"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-600 group-hover:text-white">
                                <Store :size="17" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Gestionar sucursales
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    {{ branchesStore.total }} sucursales registradas
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-500" />
                        </button>

                        <button
                            type="button"
                            @click="router.push('/users')"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/40 hover:shadow-md"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                                <UserCog :size="17" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Gestionar usuarios
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    {{ usersStore.total }} cuentas registradas
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                        </button>

                        <a
                            :href="docsUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50/40 hover:shadow-md"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 transition group-hover:bg-sky-600 group-hover:text-white">
                                <BookOpen :size="17" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Documentación API
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    Swagger · OpenAPI
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-sky-500" />
                        </a>

                        <button
                            type="button"
                            :disabled="store.loading"
                            @click="loadDashboard"
                            class="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-amber-200 hover:bg-amber-50/40 hover:shadow-md disabled:opacity-60"
                        >
                            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 transition group-hover:bg-amber-500 group-hover:text-white">
                                <RefreshCw :size="17" :class="store.loading ? 'animate-spin' : ''" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block text-[12px] font-bold text-slate-800">
                                    Sincronizar datos
                                </span>
                                <span class="block text-[10.5px] text-slate-400">
                                    {{ lastSyncLabel }}
                                </span>
                            </span>
                            <ChevronRight :size="15" class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-amber-500" />
                        </button>
                    </div>
                </article>

                <article class="relative overflow-hidden rounded-2xl border border-brand-800/20 bg-gradient-to-br from-brand-900 to-brand-950 p-5 text-white shadow-lg">
                    <div
                        class="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-gold-400/10 blur-2xl"
                        aria-hidden="true"
                    />
                    <p class="text-[9px] font-extrabold uppercase tracking-[0.18em] text-brand-200/70">
                        Entorno actual
                    </p>

                    <div class="mt-3 space-y-2.5 text-[11px]">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-white/50">Modo</span>
                            <span class="font-bold text-white/90">Desarrollo</span>
                        </div>
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-white/50">Prefijo API</span>
                            <span class="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-100">
                                /api/v1
                            </span>
                        </div>
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-white/50">Stack</span>
                            <span class="font-bold text-white/90">Vue · NestJS</span>
                        </div>
                    </div>

                    <div class="mt-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

                    <p class="mt-3 flex items-center gap-1.5 text-[10px] leading-4 text-white/40">
                        <Server :size="11" />
                        Datos servidos por tu API REST.
                    </p>
                </article>
            </div>
        </section>
    </div>
</template>
