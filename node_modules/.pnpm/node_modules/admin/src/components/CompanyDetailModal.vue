<script setup lang="ts">
import { computed, ref } from 'vue';

import {
    Building2,
    Hash,
    ReceiptText,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Clock,
    Pencil,
    PowerOff,
    CircleCheck,
    Store,
    FileDown,
} from 'lucide-vue-next';

import DetailModal from './ui/DetailModal.vue';
import DetailCard from './ui/DetailCard.vue';
import DetailLine from './ui/DetailLine.vue';
import DetailPill from './ui/DetailPill.vue';

import { formatDate, formatDateTime } from '../utils/format';
import { exportCompanyKardex } from '../utils/companyKardex';

import type { Company } from '../types/company';
import type { Branch } from '../types/branch';

const props = withDefaults(
    defineProps<{
        open: boolean;
        company: Company | null;
        branches?: Branch[];
        loading?: boolean;
    }>(),
    {
        branches: () => [],
        loading: false,
    },
);

const emit = defineEmits<{
    close: [];
    edit: [];
    toggleActive: [];
    branches: [];
}>();

const kardexError = ref('');

const displayName = computed(() =>
    props.company?.legalName || 'Detalle de empresa',
);

const tradeName = computed(() => {
    if (!props.company?.tradeName) return 'Sin nombre comercial';

    const legal = props.company.legalName?.trim().toLowerCase();

    return props.company.tradeName.trim().toLowerCase() === legal
        ? 'Nombre comercial igual a la razón social'
        : props.company.tradeName;
});

const activeBranches = computed(
    () => props.branches.filter((branch) => branch.isActive).length,
);

const visibleBranches = computed(() => props.branches.slice(0, 5));

const hiddenBranches = computed(
    () => Math.max(0, props.branches.length - visibleBranches.value.length),
);

const emailHref = computed(() =>
    props.company?.email ? `mailto:${props.company.email}` : '',
);

const phoneHref = computed(() =>
    props.company?.phone ? `tel:${props.company.phone}` : '',
);

function exportKardex(): void {
    if (!props.company) return;

    kardexError.value = '';

    try {
        exportCompanyKardex(props.company, props.branches);
    } catch (exception) {
        kardexError.value =
            exception instanceof Error
                ? exception.message
                : 'No se pudo generar el kardex de la empresa.';
    }
}
</script>

<template>
    <DetailModal
        :open="open"
        title="Empresa"
        subtitle="Datos de contacto"
        :icon="Building2"
        accent="violet"
        :loading="loading"
        @close="emit('close')"
    >
        <DetailCard
            v-if="company"
            :name="displayName"
            :meta="tradeName"
            :icon="Building2"
            accent="violet"
        >
            <template #badges>
                <DetailPill :tone="company.isActive ? 'success' : 'danger'">
                    {{ company.isActive ? 'Activa' : 'Inactiva' }}
                </DetailPill>

                <DetailPill :icon="Hash" :dot="false">
                    {{ company.code }}
                </DetailPill>

                <DetailPill v-if="company.taxId" :icon="ReceiptText" :dot="false">
                    NIT {{ company.taxId }}
                </DetailPill>
            </template>

            <DetailLine
                label="Correo electrónico"
                :value="company.email"
                :icon="Mail"
                :href="emailHref"
                accent="violet"
            />

            <DetailLine
                label="Teléfono"
                :value="company.phone"
                :icon="Phone"
                :href="phoneHref"
                accent="amber"
            />

            <DetailLine
                label="Dirección"
                :value="company.address"
                :icon="MapPin"
                accent="sky"
            />

            <!-- Sucursales de la empresa -->
            <div class="px-5 py-4 sm:px-6">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2">
                        <p class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                            Sucursales
                        </p>
                        <span class="rounded-full bg-violet-50 px-2 py-0.5 text-[9.5px] font-extrabold text-violet-700 ring-1 ring-inset ring-violet-100">
                            {{ branches.length }}
                        </span>
                    </div>

                    <button
                        v-if="branches.length"
                        type="button"
                        class="text-[10.5px] font-extrabold text-violet-700 transition hover:text-violet-900 hover:underline"
                        @click="emit('branches')"
                    >
                        Ver todas
                    </button>
                </div>

                <ul v-if="visibleBranches.length" class="mt-2.5 space-y-1.5">
                    <li
                        v-for="branch in visibleBranches"
                        :key="branch.id"
                        class="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-2"
                    >
                        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-violet-700 ring-1 ring-violet-100">
                            <Store :size="13" :stroke-width="1.9" />
                        </span>

                        <div class="min-w-0 flex-1">
                            <p class="truncate text-[11.5px] font-bold text-slate-700">
                                {{ branch.name }}
                            </p>
                            <p class="truncate text-[10px] font-medium text-slate-400">
                                {{ branch.code }}<template v-if="branch.phone"> · {{ branch.phone }}</template>
                            </p>
                        </div>

                        <span
                            class="h-1.5 w-1.5 shrink-0 rounded-full"
                            :class="branch.isActive ? 'bg-emerald-500' : 'bg-rose-400'"
                            :title="branch.isActive ? 'Sucursal activa' : 'Sucursal inactiva'"
                        />
                    </li>
                </ul>

                <p
                    v-else
                    class="mt-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2.5 text-[11px] font-semibold text-slate-400"
                >
                    Esta empresa todavía no tiene sucursales registradas.
                </p>

                <p
                    v-if="hiddenBranches"
                    class="mt-2 text-[10.5px] font-semibold text-slate-400"
                >
                    +{{ hiddenBranches }} sucursal(es) más · {{ activeBranches }} activa(s) en total
                </p>

                <p
                    v-if="kardexError"
                    class="mt-2 rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-2 text-[10.5px] font-semibold text-rose-700"
                >
                    {{ kardexError }}
                </p>
            </div>

            <template #meta>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-slate-400">
                    <span class="inline-flex items-center gap-1.5">
                        <CalendarDays :size="12" />
                        Creada el {{ formatDate(company.createdAt) }}
                    </span>
                    <span class="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
                    <span class="inline-flex items-center gap-1.5">
                        <Clock :size="12" />
                        Actualizada {{ formatDateTime(company.updatedAt) }}
                    </span>
                </div>
            </template>
        </DetailCard>

        <!-- Esqueleto -->
        <div v-else class="space-y-3" aria-hidden="true">
            <div class="skeleton h-32 w-full rounded-3xl" />
            <div class="skeleton h-14 w-full rounded-2xl" />
            <div class="skeleton h-14 w-full rounded-2xl" />
        </div>

        <template #footer>
            <button
                type="button"
                class="btn btn-secondary btn-sm w-full sm:w-auto"
                @click="emit('close')"
            >
                Cerrar
            </button>

            <button
                type="button"
                class="btn btn-secondary btn-sm w-full sm:w-auto"
                :disabled="!company"
                title="Generar kardex en PDF con las sucursales de la empresa"
                @click="exportKardex"
            >
                <FileDown :size="15" />
                Kardex PDF
            </button>

            <button
                v-if="company"
                type="button"
                class="btn btn-sm w-full sm:w-auto"
                :class="company.isActive ? 'btn-danger-soft' : 'btn-secondary'"
                @click="emit('toggleActive')"
            >
                <PowerOff v-if="company.isActive" :size="15" />
                <CircleCheck v-else :size="15" />
                {{ company.isActive ? 'Desactivar' : 'Activar' }}
            </button>

            <button
                type="button"
                class="btn btn-primary btn-sm w-full sm:w-auto"
                :disabled="!company"
                @click="emit('edit')"
            >
                <Pencil :size="15" />
                Modificar
            </button>
        </template>
    </DetailModal>
</template>
