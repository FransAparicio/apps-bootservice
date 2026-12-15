<script setup lang="ts">
import { computed } from 'vue';

import {
    Mail,
    Phone,
    MapPin,
    UserRound,
    Building2,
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

import type { Person } from '../types/person';

const props = withDefaults(
    defineProps<{
        open: boolean;
        person: Person | null;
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
}>();

const isLegal = computed(() => props.person?.personType === 'LEGAL');

const displayName = computed(() => {
    if (!props.person) return 'Detalle de persona';

    if (props.person.personType === 'LEGAL') {
        return props.person.businessName || 'Sin razón social';
    }

    const name = `${props.person.firstName ?? ''} ${props.person.lastName ?? ''}`.trim();

    return name || 'Sin nombre';
});

const initials = computed(() => displayName.value.trim().charAt(0).toUpperCase() || '?');

const documentLabel = computed(() => {
    if (!props.person) return 'Sin documento';

    const { documentType, documentNumber } = props.person;

    if (documentType && documentNumber) {
        return `${documentType} · ${documentNumber}`;
    }

    return documentType || documentNumber || 'Sin documento';
});

const headerTitle = computed(() =>
    isLegal.value ? 'Persona jurídica' : 'Persona natural',
);

const emailHref = computed(() =>
    props.person?.email ? `mailto:${props.person.email}` : '',
);

const phoneHref = computed(() =>
    props.person?.phone ? `tel:${props.person.phone}` : '',
);
</script>

<template>
    <DetailModal
        :open="open"
        :title="headerTitle"
        subtitle="Información de contacto"
        :icon="isLegal ? Building2 : UserRound"
        :accent="isLegal ? 'violet' : 'brand'"
        :loading="loading"
        @close="emit('close')"
    >
        <DetailCard
            v-if="person"
            :name="displayName"
            :meta="documentLabel"
            :initials="initials"
            :accent="isLegal ? 'violet' : 'brand'"
        >
            <template #badges>
                <DetailPill :tone="person.isActive ? 'success' : 'danger'">
                    {{ person.isActive ? 'Activa' : 'Inactiva' }}
                </DetailPill>

                <DetailPill
                    :icon="isLegal ? Building2 : UserRound"
                    :dot="false"
                >
                    {{ isLegal ? 'Persona jurídica' : 'Persona natural' }}
                </DetailPill>
            </template>

            <DetailLine
                label="Correo electrónico"
                :value="person.email"
                :icon="Mail"
                :href="emailHref"
                accent="brand"
            />

            <DetailLine
                label="Teléfono"
                :value="person.phone"
                :icon="Phone"
                :href="phoneHref"
                accent="amber"
            />

            <DetailLine
                label="Dirección"
                :value="person.address"
                :icon="MapPin"
                accent="sky"
            />

            <template #meta>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-slate-400">
                    <span class="inline-flex items-center gap-1.5">
                        <CalendarDays :size="12" />
                        Creado el {{ formatDate(person.createdAt) }}
                    </span>
                    <span class="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
                    <span class="inline-flex items-center gap-1.5">
                        <Clock :size="12" />
                        Actualizado {{ formatDateTime(person.updatedAt) }}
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
                v-if="person"
                type="button"
                class="w-full sm:w-auto"
                :class="person.isActive ? 'btn btn-danger-soft btn-sm' : 'btn btn-secondary btn-sm'"
                @click="emit('toggleActive')"
            >
                <PowerOff v-if="person.isActive" :size="16" />
                <CircleCheck v-else :size="16" />
                {{ person.isActive ? 'Desactivar' : 'Activar' }}
            </button>

            <button
                type="button"
                class="btn btn-primary btn-sm w-full sm:w-auto"
                :disabled="!person"
                @click="emit('edit')"
            >
                <Pencil :size="16" />
                Modificar
            </button>
        </template>
    </DetailModal>
</template>
