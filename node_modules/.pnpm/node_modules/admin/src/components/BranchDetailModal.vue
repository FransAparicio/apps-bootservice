<script setup lang="ts">
import { computed } from 'vue';

import {
    Store,
    Hash,
    Building2,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Clock,
    Pencil,
    PowerOff,
    CircleCheck,
} from 'lucide-vue-next';

import DetailModal from './ui/DetailModal.vue';
import DetailCard from './ui/DetailCard.vue';
import DetailLine from './ui/DetailLine.vue';
import DetailPill from './ui/DetailPill.vue';

import { formatDate, formatDateTime } from '../utils/format';

import type { Branch } from '../types/branch';

const props = withDefaults(
    defineProps<{
        open: boolean;
        branch: Branch | null;
        loading?: boolean;
    }>(),
    {
        loading: false,
    },
);

const emit = defineEmits<{
    close: [];
    edit: [];
    toggleActive: [];
    company: [];
}>();

const displayName = computed(() =>
    props.branch?.name || 'Detalle de sucursal',
);

const companyName = computed(() => {
    if (!props.branch?.company) return 'Empresa no disponible';

    return (
        props.branch.company.tradeName ||
        props.branch.company.legalName ||
        'Empresa no disponible'
    );
});

const hasCompany = computed(() => Boolean(props.branch?.company));

const emailHref = computed(() =>
    props.branch?.email ? `mailto:${props.branch.email}` : '',
);

const phoneHref = computed(() =>
    props.branch?.phone ? `tel:${props.branch.phone}` : '',
);
</script>

<template>
    <DetailModal
        :open="open"
        title="Sucursal"
        subtitle="Datos de contacto"
        :icon="Store"
        accent="amber"
        :loading="loading"
        @close="emit('close')"
    >
        <DetailCard
            v-if="branch"
            :name="displayName"
            :meta="hasCompany ? companyName : 'Sucursal independiente'"
            :icon="Store"
            accent="amber"
        >
            <template #badges>
                <DetailPill :tone="branch.isActive ? 'success' : 'danger'">
                    {{ branch.isActive ? 'Activa' : 'Inactiva' }}
                </DetailPill>

                <DetailPill :icon="Hash" :dot="false">
                    {{ branch.code }}
                </DetailPill>

                <DetailPill v-if="branch.company" :icon="Building2" :dot="false">
                    {{ branch.company.code }}
                </DetailPill>
            </template>

            <DetailLine
                label="Correo electrónico"
                :value="branch.email"
                :icon="Mail"
                :href="emailHref"
                accent="amber"
            />

            <DetailLine
                label="Teléfono"
                :value="branch.phone"
                :icon="Phone"
                :href="phoneHref"
                accent="brand"
            />

            <DetailLine
                label="Dirección"
                :value="branch.address"
                :icon="MapPin"
                accent="sky"
            />

            <template #meta>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-slate-400">
                    <span class="inline-flex items-center gap-1.5">
                        <CalendarDays :size="12" />
                        Creada el {{ formatDate(branch.createdAt) }}
                    </span>
                    <span class="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
                    <span class="inline-flex items-center gap-1.5">
                        <Clock :size="12" />
                        Actualizada {{ formatDateTime(branch.updatedAt) }}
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
                v-if="hasCompany"
                type="button"
                class="btn btn-secondary btn-sm w-full sm:w-auto"
                @click="emit('company')"
            >
                <Building2 :size="16" />
                Ver empresa
            </button>

            <button
                v-if="branch"
                type="button"
                class="w-full sm:w-auto"
                :class="branch.isActive ? 'btn btn-danger-soft btn-sm' : 'btn btn-secondary btn-sm'"
                @click="emit('toggleActive')"
            >
                <PowerOff v-if="branch.isActive" :size="16" />
                <CircleCheck v-else :size="16" />
                {{ branch.isActive ? 'Desactivar' : 'Activar' }}
            </button>

            <button
                type="button"
                class="btn btn-primary btn-sm w-full sm:w-auto"
                :disabled="!branch"
                @click="emit('edit')"
            >
                <Pencil :size="16" />
                Modificar
            </button>
        </template>
    </DetailModal>
</template>
