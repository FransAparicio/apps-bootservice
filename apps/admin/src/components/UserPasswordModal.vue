<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import {
    X,
    KeyRound,
    Save,
    ShieldCheck,
    AlertCircle,
    Loader2,
    Mail,
    UserCog,
} from 'lucide-vue-next';

import BasePasswordInput from './ui/BasePasswordInput.vue';

import type { User } from '../types/user';

const props = withDefaults(
    defineProps<{
        open: boolean;
        user: User | null;
        saving?: boolean;
    }>(),
    {
        saving: false,
    },
);

const emit = defineEmits<{
    close: [];
    save: [password: string];
}>();

const validationError = ref('');

const form = reactive({
    password: '',
    confirmPassword: '',
});

const userLabel = computed(() => {
    if (!props.user) return '';

    return props.user.username
        ? `@${props.user.username} · ${props.user.email}`
        : props.user.email;
});

watch(
    () => [props.open, props.user?.id] as const,
    () => {
        if (!props.open) return;

        form.password = '';
        form.confirmPassword = '';
        validationError.value = '';
    },
    { immediate: true },
);

function closeModal(): void {
    if (props.saving) return;
    emit('close');
}

function passwordByteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

function submit(): void {
    validationError.value = '';

    if (!form.password) {
        validationError.value = 'La nueva contraseña es obligatoria.';
        return;
    }

    if (form.password.length < 8) {
        validationError.value =
            'La contraseña debe tener al menos 8 caracteres.';
        return;
    }

    if (passwordByteLength(form.password) > 72) {
        validationError.value =
            'La contraseña no puede superar los 72 bytes.';
        return;
    }

    if (form.password !== form.confirmPassword) {
        validationError.value = 'Las contraseñas no coinciden.';
        return;
    }

    emit('save', form.password);
}
</script>

<template>
    <Teleport to="body">
        <Transition name="modal">
            <div
                v-if="open"
                class="fixed inset-0 z-[100] flex items-stretch justify-center bg-brand-950/70 p-0 backdrop-blur-[6px] sm:items-center sm:p-5"
                @click.self="closeModal"
            >
                <section
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="user-password-modal-title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-xl sm:rounded-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-4 sm:px-7 sm:py-5">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="icon-tile h-11 w-11 shrink-0">
                                <KeyRound :size="21" />
                            </div>

                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="user-password-modal-title"
                                        class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base"
                                    >
                                        Cambiar contraseña
                                    </h2>
                                    <span class="badge badge-warning">
                                        Seguridad
                                    </span>
                                </div>
                                <p class="mt-1 truncate text-[11px] text-slate-400">
                                    {{ userLabel || 'Cuenta de usuario' }}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            aria-label="Cerrar formulario"
                            :disabled="saving"
                            @click="closeModal"
                            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-slate-400 transition hover:border-slate-200 hover:bg-white hover:text-slate-700 disabled:opacity-40"
                        >
                            <X :size="19" />
                        </button>
                    </header>

                    <form
                        @submit.prevent="submit"
                        class="flex min-h-0 flex-1 flex-col"
                    >
                        <div class="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
                            <div
                                v-if="user"
                                class="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                            >
                                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 ring-1 ring-slate-200">
                                    <UserCog :size="17" />
                                </span>
                                <div class="min-w-0">
                                    <p class="flex items-center gap-1.5 truncate text-[12px] font-bold text-slate-800">
                                        <Mail :size="12" class="shrink-0 text-slate-400" />
                                        {{ user.email }}
                                    </p>
                                    <p class="mt-0.5 text-[10.5px] text-slate-400">
                                        La nueva contraseña se aplicará de inmediato.
                                    </p>
                                </div>
                            </div>

                            <div class="grid gap-4">
                                <BasePasswordInput
                                    v-model="form.password"
                                    label="Nueva contraseña"
                                    :icon="KeyRound"
                                    placeholder="Mínimo 8 caracteres"
                                    maxlength="72"
                                    autocomplete="new-password"
                                    hint="Mínimo 8 caracteres y máximo 72 bytes."
                                    required
                                />

                                <BasePasswordInput
                                    v-model="form.confirmPassword"
                                    label="Confirmar contraseña"
                                    :icon="ShieldCheck"
                                    placeholder="Repite la nueva contraseña"
                                    maxlength="72"
                                    autocomplete="new-password"
                                    required
                                />
                            </div>

                            <div
                                v-if="validationError"
                                role="alert"
                                class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-[12px] font-semibold text-rose-700"
                            >
                                <AlertCircle :size="16" class="mt-0.5 shrink-0" />
                                <span>{{ validationError }}</span>
                            </div>
                        </div>

                        <footer class="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                            <p class="hidden items-center gap-1.5 text-[10px] text-slate-400 sm:flex">
                                <span class="h-1.5 w-1.5 rounded-full bg-brand-400" />
                                Los campos marcados con <span class="font-bold text-rose-500">*</span> son obligatorios.
                            </p>

                            <div class="flex flex-col-reverse gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    :disabled="saving"
                                    @click="closeModal"
                                    class="btn btn-secondary"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    :disabled="saving"
                                    class="btn btn-primary min-w-[9.5rem]"
                                >
                                    <Loader2
                                        v-if="saving"
                                        :size="16"
                                        class="animate-spin"
                                    />
                                    <Save v-else :size="16" />
                                    {{ saving ? 'Actualizando…' : 'Actualizar contraseña' }}
                                </button>
                            </div>
                        </footer>
                    </form>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.2s ease;
}

.modal-enter-active section,
.modal-leave-active section {
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from section,
.modal-leave-to section {
    transform: translateY(14px) scale(0.985);
}
</style>
