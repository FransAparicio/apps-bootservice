<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
    Users,
    Server,
    ArrowRight,
    UserPlus,
    Activity,
} from 'lucide-vue-next';

import { usePersonsStore } from '../stores/persons';

const store = usePersonsStore();

const router = useRouter();

const apiOnline = ref(false);

onMounted(async () => {

    try {

        store.page = 1;
        store.limit = 5;

        await store.fetchPersons();

        apiOnline.value = true;

    } catch {

        apiOnline.value = false;
    }
});

function personName(person: any) {

    if (person.personType === 'LEGAL') {
        return person.businessName;
    }

    return `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim();
}
</script>

<template>

    <div class="space-y-8">

        <!-- BIENVENIDA -->
        <section class="relative overflow-hidden rounded-2xl bg-slate-900 p-7 text-white md:p-9">

            <div class="relative z-10 max-w-xl">

                <p class="text-sm font-medium text-emerald-400">
                    BOOTSERVICE ERP
                </p>

                <h1 class="mt-3 text-2xl font-bold md:text-3xl">
                    Bienvenido al panel administrativo
                </h1>

                <p class="mt-3 text-sm leading-6 text-slate-300">
                    Administra la información de tu empresa desde un solo lugar.
                    Gestiona personas y prepara tu sistema para los siguientes módulos.
                </p>

                <button
                    @click="router.push('/persons')"
                    class="mt-6 flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                >
                    Gestionar personas

                    <ArrowRight :size="18" />
                </button>

            </div>

            <div class="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[40px] border-emerald-500/10"></div>

        </section>

        <!-- ESTADÍSTICAS -->
        <section>

            <div class="mb-5">
                <h2 class="text-lg font-bold text-slate-800">
                    Resumen general
                </h2>

                <p class="text-sm text-slate-500">
                    Información obtenida de tu sistema.
                </p>
            </div>

            <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <!-- PERSONAS -->
                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div class="flex items-center justify-between">

                        <div class="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                            <Users :size="23" />
                        </div>

                        <Activity class="text-slate-300" :size="20" />

                    </div>

                    <p class="mt-5 text-sm text-slate-500">
                        Personas registradas
                    </p>

                    <h3 class="mt-1 text-3xl font-bold text-slate-800">
                        {{ store.total }}
                    </h3>

                    <p class="mt-2 text-xs text-slate-400">
                        Total informado por la API
                    </p>

                </div>

                <!-- API -->
                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div class="flex items-center justify-between">

                        <div class="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Server :size="23" />
                        </div>

                        <span
                            :class="apiOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'"
                            class="rounded-full px-3 py-1 text-xs font-semibold"
                        >
                            {{ apiOnline ? 'Conectada' : 'Sin conexión' }}
                        </span>

                    </div>

                    <p class="mt-5 text-sm text-slate-500">
                        Estado de la API REST
                    </p>

                    <h3 class="mt-1 text-2xl font-bold text-slate-800">
                        {{ apiOnline ? 'Operativa' : 'Desconectada' }}
                    </h3>

                    <p class="mt-2 text-xs text-slate-400">
                        NestJS · PostgreSQL
                    </p>

                </div>

                <!-- ATAJO -->
                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div class="rounded-xl bg-violet-50 p-3 text-violet-600 w-fit">
                        <UserPlus :size="23" />
                    </div>

                    <p class="mt-5 text-sm text-slate-500">
                        Gestión de personas
                    </p>

                    <h3 class="mt-1 text-lg font-bold text-slate-800">
                        Administración
                    </h3>

                    <button
                        @click="router.push('/persons')"
                        class="mt-3 text-sm font-semibold text-violet-600 hover:text-violet-800"
                    >
                        Abrir módulo →
                    </button>

                </div>

                <!-- PAGINACIÓN -->
                <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <div class="rounded-xl bg-amber-50 p-3 text-amber-600 w-fit">
                        <Activity :size="23" />
                    </div>

                    <p class="mt-5 text-sm text-slate-500">
                        Registros por consulta
                    </p>

                    <h3 class="mt-1 text-3xl font-bold text-slate-800">
                        {{ store.limit }}
                    </h3>

                    <p class="mt-2 text-xs text-slate-400">
                        Límite de la tabla de personas
                    </p>

                </div>

            </div>

        </section>

        <!-- PERSONAS RECIENTES -->
        <section class="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div class="flex items-center justify-between border-b border-slate-100 p-6">

                <div>
                    <h2 class="font-bold text-slate-800">
                        Personas recientes
                    </h2>

                    <p class="mt-1 text-xs text-slate-400">
                        Últimos registros devueltos por la API.
                    </p>
                </div>

                <button
                    @click="router.push('/persons')"
                    class="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                >
                    Ver todas
                </button>

            </div>

            <div v-if="store.loading" class="p-8 text-center text-sm text-slate-400">
                Cargando información...
            </div>

            <div v-else-if="store.persons.length === 0" class="p-10 text-center">

                <Users class="mx-auto text-slate-300" :size="35"/>

                <p class="mt-3 font-medium text-slate-600">
                    Todavía no hay personas registradas.
                </p>

            </div>

            <div v-else class="divide-y divide-slate-100">

                <div
                    v-for="person in store.persons.slice(0, 5)"
                    :key="person.id"
                    class="flex items-center justify-between gap-3 px-6 py-4"
                >

                    <div class="flex min-w-0 items-center gap-3">

                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                            {{ personName(person)?.charAt(0)?.toUpperCase() || 'P' }}
                        </div>

                        <div class="min-w-0">

                            <p class="truncate text-sm font-semibold text-slate-800">
                                {{ personName(person) }}
                            </p>

                            <p class="truncate text-xs text-slate-400">
                                {{ person.email || 'Sin correo registrado' }}
                            </p>

                        </div>

                    </div>

                    <span class="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {{ person.isActive ? 'Activo' : 'Inactivo' }}
                    </span>

                </div>

            </div>

        </section>

    </div>

</template>