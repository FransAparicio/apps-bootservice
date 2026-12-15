<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import {
    X,
    UserCog,
    Save,
    Mail,
    AtSign,
    ShieldCheck,
    AlertCircle,
    Loader2,
    KeyRound,
} from 'lucide-vue-next';

import BaseInput from './ui/BaseInput.vue';
import BasePasswordInput from './ui/BasePasswordInput.vue';

import type { User, UserFormPayload } from '../types/user';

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
    save: [payload: UserFormPayload];
}>();

const validationError = ref('');

const form = reactive({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
});

const isEditing = computed(() => Boolean(props.user));

watch(
    () => [props.open, props.user?.id] as const,
    () => {
        if (!props.open) return;

        const user = props.user;

        Object.assign(form, {
            email: user?.email ?? '',
            username: user?.username ?? '',
            password: '',
            confirmPassword: '',
        });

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

    const email = form.email.trim().toLowerCase();

    if (!email) {
        validationError.value = 'El correo electrónico es obligatorio.';
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        validationError.value =
            'El correo electrónico no tiene un formato válido.';
        return;
    }

    if (email.length > 254) {
        validationError.value =
            'El correo no puede superar los 254 caracteres.';
        return;
    }

    const username = form.username.trim().toLowerCase();

    if (username) {
        if (username.length < 3 || username.length > 50) {
            validationError.value =
                'El nombre de usuario debe tener entre 3 y 50 caracteres.';
            return;
        }

        if (!/^[a-z0-9._-]+$/.test(username)) {
            validationError.value =
                'El nombre de usuario solo admite letras minúsculas, números, puntos, guiones y guiones bajos.';
            return;
        }
    }

    if (!isEditing.value) {
        if (!form.password) {
            validationError.value = 'La contraseña es obligatoria.';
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
    }

    const payload: UserFormPayload = {
        email,
        username: username || null,
    };

    if (!isEditing.value) {
        payload.password = form.password;
    }

    emit('save', payload);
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
                    aria-labelledby="user-modal-title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-2xl sm:rounded-3xl lg:max-w-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-4 sm:px-7 sm:py-5">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="icon-tile h-11 w-11 shrink-0">
                                <UserCog :size="21" />
                            </div>

                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="user-modal-title"
                                        class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base"
                                    >
                                        {{ isEditing ? 'Modificar usuario' : 'Registrar usuario' }}
                                    </h2>
                                    <span
                                        class="badge"
                                        :class="isEditing ? 'badge-warning' : 'badge-success'"
                                    >
                                        {{ isEditing ? 'Edición' : 'Nuevo' }}
                                    </span>
                                </div>
                                <p class="mt-1 text-[11px] text-slate-400">
                                    Credenciales de acceso y seguridad de la cuenta.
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
                        <div class="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
                            <!-- Credenciales -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                                        <Mail :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Credenciales de acceso
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">
                                    <BaseInput
                                        v-model="form.email"
                                        label="Correo electrónico"
                                        :icon="Mail"
                                        type="email"
                                        placeholder="usuario@bootservice.com"
                                        maxlength="254"
                                        autocomplete="email"
                                        required
                                    />

                                    <BaseInput
                                        v-model="form.username"
                                        label="Nombre de usuario"
                                        :icon="AtSign"
                                        placeholder="Ej. juan.perez"
                                        maxlength="50"
                                        autocomplete="username"
                                        hint="Opcional. Letras minúsculas, números, puntos, guiones y guiones bajos."
                                    />
                                </div>
                            </section>

                            <!-- Contraseña -->
                            <section v-if="!isEditing">
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                                        <KeyRound :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Seguridad de la cuenta
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">
                                    <BasePasswordInput
                                        v-model="form.password"
                                        label="Contraseña"
                                        :icon="KeyRound"
                                        placeholder="Mínimo 8 caracteres"
                                        maxlength="72"
                                        autocomplete="new-password"
                                        required
                                    />

                                    <BasePasswordInput
                                        v-model="form.confirmPassword"
                                        label="Confirmar contraseña"
                                        :icon="ShieldCheck"
                                        placeholder="Repite la contraseña"
                                        maxlength="72"
                                        autocomplete="new-password"
                                        required
                                    />
                                </div>
                            </section>

                            <div
                                v-else
                                class="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-[12px] font-semibold text-sky-800"
                            >
                                <KeyRound :size="16" class="mt-0.5 shrink-0" />
                                <span>
                                    La contraseña no se modifica desde este formulario.
                                    Usa el botón de llave en el listado para actualizarla.
                                </span>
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
                                    {{ saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Registrar usuario' }}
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
