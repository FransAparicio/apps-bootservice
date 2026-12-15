<script setup lang="ts">
import { computed } from 'vue';

import {
    UserCog,
    ShieldCheck,
    MailCheck,
    LogIn,
    CalendarDays,
    Clock,
    Pencil,
    PowerOff,
    CircleCheck,
    KeyRound,
} from 'lucide-vue-next';

import DetailModal from './ui/DetailModal.vue';
import DetailCard from './ui/DetailCard.vue';
import DetailLine from './ui/DetailLine.vue';
import DetailPill from './ui/DetailPill.vue';

import { formatDate, formatDateTime } from '../utils/format';

import type { User } from '../types/user';

const props = withDefaults(
    defineProps<{
        open: boolean;
        user: User | null;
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
    password: [];
}>();

const displayName = computed(() => props.user?.email || 'Detalle de usuario');

const initials = computed(() => {
    if (!props.user) return '?';

    const source = props.user.username || props.user.email;

    return source.trim().charAt(0).toUpperCase() || '?';
});

const username = computed(() =>
    props.user?.username ? `@${props.user.username}` : 'Sin nombre de usuario',
);

const verification = computed(() => {
    if (!props.user?.emailVerifiedAt) return 'Correo pendiente de verificación';

    return `Verificado el ${formatDate(props.user.emailVerifiedAt)}`;
});

const lastLogin = computed(() => {
    if (!props.user?.lastLoginAt) return 'Sin accesos registrados';

    return formatDateTime(props.user.lastLoginAt);
});
</script>

<template>
    <DetailModal
        :open="open"
        title="Usuario"
        subtitle="Acceso y seguridad"
        :icon="UserCog"
        accent="sky"
        :loading="loading"
        @close="emit('close')"
    >
        <DetailCard
            v-if="user"
            :name="displayName"
            :meta="username"
            :initials="initials"
            accent="sky"
        >
            <template #badges>
                <DetailPill :tone="user.isActive ? 'success' : 'danger'">
                    {{ user.isActive ? 'Activo' : 'Inactivo' }}
                </DetailPill>

                <DetailPill :icon="ShieldCheck" :dot="false">
                    Cuenta del sistema
                </DetailPill>
            </template>

            <DetailLine
                label="Último acceso"
                :value="lastLogin"
                :icon="LogIn"
                accent="sky"
            />

            <DetailLine
                label="Verificación de correo"
                :value="verification"
                :icon="MailCheck"
                accent="violet"
            />

            <template #meta>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-medium text-slate-400">
                    <span class="inline-flex items-center gap-1.5">
                        <CalendarDays :size="12" />
                        Creada el {{ formatDate(user.createdAt) }}
                    </span>
                    <span class="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
                    <span class="inline-flex items-center gap-1.5">
                        <Clock :size="12" />
                        Actualizada {{ formatDateTime(user.updatedAt) }}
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
                :disabled="!user"
                @click="emit('password')"
            >
                <KeyRound :size="16" />
                Contraseña
            </button>

            <button
                v-if="user"
                type="button"
                class="w-full sm:w-auto"
                :class="user.isActive ? 'btn btn-danger-soft btn-sm' : 'btn btn-secondary btn-sm'"
                @click="emit('toggleActive')"
            >
                <PowerOff v-if="user.isActive" :size="16" />
                <CircleCheck v-else :size="16" />
                {{ user.isActive ? 'Desactivar' : 'Activar' }}
            </button>

            <button
                type="button"
                class="btn btn-primary btn-sm w-full sm:w-auto"
                :disabled="!user"
                @click="emit('edit')"
            >
                <Pencil :size="16" />
                Modificar
            </button>
        </template>
    </DetailModal>
</template>
