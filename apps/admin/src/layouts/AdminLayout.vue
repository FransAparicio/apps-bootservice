<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';

import {
    LayoutDashboard,
    Users,
    Building2,
    Store,
    ShieldCheck,
    Settings,
    Package,
    ShoppingCart,
    Wallet,
    Menu,
    X,
    Bell,
    ChevronRight,
    Sparkles,
} from 'lucide-vue-next';

const route = useRoute();
const mobileOpen = ref(false);

const pageTitle = computed(() =>
    String(route.meta.title || 'Panel administrativo'),
);

const today = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
}).format(new Date());

watch(
    () => route.fullPath,
    () => {
        mobileOpen.value = false;
    },
);

const navigation = [
    {
        section: 'General',
        items: [
            {
                title: 'Dashboard',
                path: '/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        section: 'Núcleo del sistema',
        items: [
            {
                title: 'Personas',
                path: '/persons',
                icon: Users,
            },
            {
                title: 'Empresas',
                path: '/companies',
                icon: Building2,
            },
            {
                title: 'Sucursales',
                path: '/branches',
                icon: Store,
            },
            {
                title: 'Seguridad y accesos',
                path: '/security',
                icon: ShieldCheck,
                disabled: true,
            },
            {
                title: 'Configuración',
                path: '/settings',
                icon: Settings,
                disabled: true,
            },
        ],
    },
    {
        section: 'Gestión comercial',
        items: [
            {
                title: 'Productos',
                path: '/products',
                icon: Package,
                disabled: true,
            },
            {
                title: 'Ventas',
                path: '/sales',
                icon: ShoppingCart,
                disabled: true,
            },
            {
                title: 'Finanzas',
                path: '/finance',
                icon: Wallet,
                disabled: true,
            },
        ],
    },
];

function isActive(path: string): boolean {
    return route.path === path;
}
</script>

<template>
    <div class="min-h-dvh">
        <Transition name="fade">
            <div
                v-if="mobileOpen"
                class="fixed inset-0 z-40 bg-brand-950/70 backdrop-blur-sm lg:hidden"
                @click="mobileOpen = false"
            />
        </Transition>

        <!-- ================= SIDEBAR ================= -->
        <aside
            :class="[
                'sidebar-surface fixed inset-y-0 left-0 z-50 flex w-[min(18.5rem,88vw)] flex-col overflow-hidden border-r border-white/5 text-white shadow-2xl transition-transform duration-300 ease-in-out lg:w-[17.5rem] lg:translate-x-0',
                mobileOpen ? 'translate-x-0' : '-translate-x-full',
            ]"
        >
            <div
                class="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border-[28px] border-white/[0.04]"
                aria-hidden="true"
            />

            <div class="relative flex h-[88px] shrink-0 items-center justify-between border-b border-white/10 px-4">
                <RouterLink to="/dashboard" class="group flex min-w-0 items-center gap-3">
                    <div class="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg ring-1 ring-white/30 transition-transform duration-300 group-hover:scale-[1.03]">
                        <img
                            src="/images/bootservice-logo.webp"
                            alt="BootService"
                            class="h-full w-full object-contain"
                        />
                    </div>

                    <div class="min-w-0">
                        <h1 class="truncate text-[1.05rem] font-extrabold tracking-tight">
                            BootService
                        </h1>
                        <p class="mt-1 text-[8.5px] font-bold tracking-[0.2em] text-brand-200/90">
                            INNOVACIÓN TECNOLÓGICA
                        </p>
                    </div>
                </RouterLink>

                <button
                    type="button"
                    aria-label="Cerrar menú"
                    @click="mobileOpen = false"
                    class="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
                >
                    <X :size="20" />
                </button>
            </div>

            <nav class="relative min-h-0 flex-1 space-y-7 overflow-y-auto px-3.5 py-6">
                <div v-for="group in navigation" :key="group.section">
                    <p class="mb-2.5 px-3 text-[9px] font-extrabold uppercase tracking-[0.19em] text-brand-200/50">
                        {{ group.section }}
                    </p>

                    <div class="space-y-1">
                        <template v-for="item in group.items" :key="item.path">
                            <RouterLink
                                v-if="!item.disabled"
                                :to="item.path"
                                class="group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200"
                                :class="
                                    isActive(item.path)
                                        ? 'bg-gradient-to-r from-brand-500/90 to-brand-700/80 text-white shadow-lg shadow-black/25 ring-1 ring-white/10'
                                        : 'text-slate-300/85 hover:bg-white/[0.07] hover:text-white'
                                "
                            >
                                <span
                                    v-if="isActive(item.path)"
                                    class="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-gold-400 shadow-[0_0_12px_rgba(232,191,94,0.8)]"
                                    aria-hidden="true"
                                />
                                <span
                                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition"
                                    :class="
                                        isActive(item.path)
                                            ? 'bg-white/15 text-white'
                                            : 'bg-white/[0.04] text-brand-200/80 group-hover:bg-white/10 group-hover:text-white'
                                    "
                                >
                                    <component
                                        :is="item.icon"
                                        :size="17"
                                        :stroke-width="1.9"
                                    />
                                </span>
                                <span class="flex-1 truncate">{{ item.title }}</span>
                                <ChevronRight
                                    v-if="isActive(item.path)"
                                    :size="15"
                                    class="text-white/60"
                                />
                            </RouterLink>

                            <div
                                v-else
                                class="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] text-white/30"
                            >
                                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.03]">
                                    <component :is="item.icon" :size="17" />
                                </span>
                                <span class="flex-1 truncate">{{ item.title }}</span>
                                <span class="rounded-md border border-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/35">
                                    Pronto
                                </span>
                            </div>
                        </template>
                    </div>
                </div>
            </nav>

            <div class="relative shrink-0 border-t border-white/10 p-3.5">
                <div class="rounded-xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-sm">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="relative flex h-2 w-2">
                                <span class="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400/60" />
                                <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            <span class="text-[11px] font-bold text-brand-100">
                                Sistema operativo
                            </span>
                        </div>
                        <span class="rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-white/50">
                            v1.0
                        </span>
                    </div>

                    <p class="mt-2 text-[10px] leading-4 text-white/40">
                        BootService ERP
                    </p>
                </div>

                <div class="mt-2.5 flex items-center justify-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/25">
                    <Sparkles :size="11" />
                    Hecho para tu negocio
                </div>
            </div>
        </aside>

        <!-- ================= CONTENIDO ================= -->
        <div class="flex min-h-dvh min-w-0 flex-col lg:pl-[17.5rem]">
            <div class="h-[3px] w-full bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" aria-hidden="true" />

            <header class="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-3 border-b border-slate-200/70 bg-white/80 px-4 shadow-[0_10px_30px_-24px_rgba(4,36,26,0.4)] backdrop-blur-xl sm:px-6 lg:px-8">
                <div class="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        aria-label="Abrir menú"
                        :aria-expanded="mobileOpen"
                        @click="mobileOpen = true"
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 lg:hidden"
                    >
                        <Menu :size="20" />
                    </button>

                    <div class="min-w-0">
                        <div class="hidden items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400 sm:flex">
                            <span>BootService</span>
                            <ChevronRight :size="11" class="text-slate-300" />
                            <span>Administración</span>
                            <ChevronRight :size="11" class="text-slate-300" />
                            <span class="text-brand-600">{{ pageTitle }}</span>
                        </div>
                        <h2 class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:mt-0.5 sm:text-[17px]">
                            {{ pageTitle }}
                        </h2>
                    </div>
                </div>

                <div class="flex shrink-0 items-center gap-2 sm:gap-3.5">
                    <p class="hidden text-right text-[10px] font-semibold capitalize leading-4 text-slate-400 xl:block">
                        {{ today }}
                    </p>

                    <button
                        type="button"
                        title="Notificaciones"
                        class="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 shadow-sm transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    >
                        <Bell :size="17" />
                        <span class="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-gold-500 ring-2 ring-white" />
                    </button>

                    <div class="flex items-center gap-2.5 border-l border-slate-200 pl-2.5 sm:pl-3.5">
                        <div class="hidden text-right sm:block">
                            <p class="text-[12px] font-extrabold leading-tight text-slate-800">
                                Administrador
                            </p>
                            <p class="text-[10px] leading-tight text-slate-400">
                                Cuenta principal
                            </p>
                        </div>
                        <div class="relative">
                            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-[13px] font-extrabold text-white shadow-md shadow-brand-800/25 ring-2 ring-white">
                                A
                            </div>
                            <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                        </div>
                    </div>
                </div>
            </header>

            <main class="mx-auto w-full max-w-[1600px] min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                <RouterView v-slot="{ Component }">
                    <Transition name="page" mode="out-in">
                        <component :is="Component" :key="route.path" />
                    </Transition>
                </RouterView>
            </main>

            <footer class="border-t border-slate-200/70 bg-white/60 px-5 py-4 backdrop-blur-sm">
                <div class="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-1.5 text-[10.5px] text-slate-400 sm:flex-row">
                    <p>
                        © {{ new Date().getFullYear() }}
                        <span class="font-bold text-slate-500">BootService</span>
                        · Innovación Tecnológica
                    </p>
                    <p class="flex items-center gap-1.5">
                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Enterprise ERP
                    </p>
                </div>
            </footer>
        </div>
    </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.page-enter-active {
    transition:
        opacity 0.28s ease,
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.page-leave-active {
    transition:
        opacity 0.16s ease,
        transform 0.16s ease;
}

.page-enter-from {
    opacity: 0;
    transform: translateY(8px);
}

.page-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
