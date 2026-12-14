<script setup lang="ts">
import { ref, computed, watch } from 'vue';

import {
    RouterLink,
    RouterView,
    useRoute,
} from 'vue-router';

import {
    LayoutDashboard,
    Users,
    Building2,
    ShieldCheck,
    Settings,
    Package,
    ShoppingCart,
    Wallet,
    Menu,
    X,
    Bell,
    ChevronRight,
    LogOut,
} from 'lucide-vue-next';

const route = useRoute();

const mobileOpen = ref(false);

const pageTitle = computed(() =>
    String(route.meta.title || 'Panel administrativo')
);

watch(
    () => route.fullPath,
    () => {
        mobileOpen.value = false;
    }
);

const navigation = [
    {
        section: 'GENERAL',
        items: [
            {
                title: 'Dashboard',
                path: '/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        section: 'NÚCLEO DEL SISTEMA',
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
                disabled: true,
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
        section: 'GESTIÓN COMERCIAL',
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

function isActive(path: string) {
    return route.path === path;
}
</script>

<template>
    <div class="min-h-dvh bg-slate-50">

        <!-- OVERLAY MÓVIL -->
        <Transition name="fade">
            <div
                v-if="mobileOpen"
                class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                @click="mobileOpen = false"
            ></div>
        </Transition>

        <!-- SIDEBAR -->
        <aside
            :class="[
                'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,88vw)] flex-col bg-brand-900 text-white shadow-2xl transition-transform duration-300 ease-in-out lg:w-72 lg:translate-x-0',
                mobileOpen ? 'translate-x-0' : '-translate-x-full'
            ]"
        >

            <!-- LOGOTIPO -->
            <div class="flex h-24 shrink-0 items-center justify-between border-b border-white/10 px-5">

                <RouterLink to="/dashboard" class="flex min-w-0 items-center gap-3">

                    <div class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-lg">
                        <img
                            src="/images/bootservice-logo.webp"
                            alt="BootService"
                            class="h-full w-full object-contain"
                        />
                    </div>

                    <div class="min-w-0">
                        <h1 class="truncate text-lg font-extrabold tracking-tight">
                            BootService
                        </h1>

                        <p class="mt-1 text-[9px] font-bold tracking-[2px] text-brand-200">
                            INNOVACIÓN TECNOLÓGICA
                        </p>

                        <p class="mt-1 text-[10px] text-white/50">
                            Enterprise ERP
                        </p>
                    </div>

                </RouterLink>

                <button
                    type="button"
                    aria-label="Cerrar menú"
                    @click="mobileOpen = false"
                    class="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
                >
                    <X :size="21"/>
                </button>

            </div>

            <!-- NAVEGACIÓN -->
            <nav class="min-h-0 flex-1 space-y-8 overflow-y-auto px-4 py-7">

                <div
                    v-for="group in navigation"
                    :key="group.section"
                >

                    <p class="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-brand-200/70">
                        {{ group.section }}
                    </p>

                    <div class="space-y-1">

                        <template
                            v-for="item in group.items"
                            :key="item.path"
                        >

                            <RouterLink
                                v-if="!item.disabled"
                                :to="item.path"
                                class="group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200"
                                :class="isActive(item.path)
                                    ? 'bg-brand-600 text-white shadow-lg shadow-black/20'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'"
                            >

                                <component
                                    :is="item.icon"
                                    :size="19"
                                    :stroke-width="1.8"
                                />

                                <span class="flex-1">
                                    {{ item.title }}
                                </span>

                                <ChevronRight
                                    v-if="isActive(item.path)"
                                    :size="16"
                                    class="text-white/70"
                                />

                            </RouterLink>

                            <div
                                v-else
                                class="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-white/35"
                            >

                                <component :is="item.icon" :size="19"/>

                                <span class="flex-1">
                                    {{ item.title }}
                                </span>

                                <span class="text-[9px] uppercase tracking-wide">
                                    Próximo
                                </span>

                            </div>

                        </template>

                    </div>

                </div>

            </nav>

            <!-- INFORMACIÓN INFERIOR -->
            <div class="shrink-0 border-t border-white/10 p-4">

                <div class="rounded-xl border border-white/10 bg-white/5 p-4">

                    <div class="flex items-center gap-2">

                        <span class="h-2 w-2 rounded-full bg-emerald-400"></span>

                        <span class="text-xs font-semibold text-brand-100">
                            Entorno de desarrollo
                        </span>

                    </div>

                    <p class="mt-2 text-[10px] leading-5 text-white/45">
                        BootService ERP · Plataforma administrativa
                    </p>

                </div>

            </div>

        </aside>

        <!-- ÁREA PRINCIPAL -->
        <div class="min-h-dvh min-w-0 lg:pl-72">

            <!-- HEADER -->
            <header class="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-xl sm:px-6 lg:px-8">

                <div class="flex min-w-0 items-center gap-3">

                    <button
                        type="button"
                        aria-label="Abrir menú"
                        :aria-expanded="mobileOpen"
                        @click="mobileOpen = true"
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-brand-50 hover:text-brand-700 lg:hidden"
                    >
                        <Menu :size="21"/>
                    </button>

                    <div class="min-w-0">

                        <p class="hidden text-[10px] font-semibold tracking-[1.5px] text-slate-400 sm:block">
                            BOOTSERVICE / ADMINISTRACIÓN
                        </p>

                        <h2 class="truncate text-base font-bold text-slate-800 sm:mt-1 sm:text-lg">
                            {{ pageTitle }}
                        </h2>

                    </div>

                </div>

                <div class="flex shrink-0 items-center gap-2 sm:gap-4">

                    <!-- NOTIFICACIONES -->
                    <div
                        class="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500"
                        title="Notificaciones"
                    >
                        <Bell :size="20"/>
                    </div>

                    <!-- PERFIL -->
                    <div class="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-5">

                        <div class="hidden text-right sm:block">
                            <p class="text-sm font-bold text-slate-800">
                                Administrador
                            </p>

                            <p class="text-[11px] text-slate-400">
                                Cuenta de desarrollo
                            </p>
                        </div>

                        <div class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-100 bg-brand-50 font-bold text-brand-800">
                            A
                        </div>

                    </div>

                </div>

            </header>

            <!-- CONTENIDO -->
            <main class="mx-auto w-full max-w-[1600px] min-w-0 p-4 sm:p-6 lg:p-8">

                <RouterView/>

            </main>

            <!-- FOOTER -->
            <footer class="border-t border-slate-200 bg-white px-5 py-4 text-center text-[11px] text-slate-400">
                © {{ new Date().getFullYear() }} BootService · Innovación Tecnológica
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
</style>