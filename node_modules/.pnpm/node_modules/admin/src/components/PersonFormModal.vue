<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import {
    X,
    UserRound,
    Building2,
    Save,
    FileText,
    Mail,
    Phone,
    MapPin,
    Check,
    AlertCircle,
    Loader2,
    IdCard,
    Contact,
} from 'lucide-vue-next';

import BaseInput from './ui/BaseInput.vue';
import BaseSelect from './ui/BaseSelect.vue';

import type {
    Person,
    PersonPayload,
    PersonType,
    DocumentType,
} from '../types/person';
import type { SelectOption } from '../types/ui';

const props = withDefaults(
    defineProps<{
        open: boolean;
        person: Person | null;
        saving?: boolean;
    }>(),
    {
        saving: false,
    },
);

const emit = defineEmits<{
    close: [];
    save: [payload: PersonPayload];
}>();

const validationError = ref('');

const form = reactive({
    personType: 'NATURAL' as PersonType,
    firstName: '',
    lastName: '',
    businessName: '',
    documentType: '' as DocumentType | '',
    documentNumber: '',
    email: '',
    phone: '',
    address: '',
});

const documentTypeOptions: SelectOption[] = [
    { label: 'Sin documento', value: '' },
    { label: 'Cédula de identidad', value: 'CI' },
    { label: 'NIT', value: 'NIT' },
    { label: 'Pasaporte', value: 'PASSPORT' },
    { label: 'Otro documento', value: 'OTHER' },
];

const documentTypeModel = computed<string | number | boolean | null>({
    get: () => form.documentType,
    set: (value) => {
        form.documentType = (value ?? '') as DocumentType | '';
    },
});

const isEditing = computed(() => Boolean(props.person));

watch(
    () => [props.open, props.person?.id] as const,
    () => {
        if (!props.open) return;

        const person = props.person;

        Object.assign(form, {
            personType: person?.personType ?? 'NATURAL',
            firstName: person?.firstName ?? '',
            lastName: person?.lastName ?? '',
            businessName: person?.businessName ?? '',
            documentType: person?.documentType ?? '',
            documentNumber: person?.documentNumber ?? '',
            email: person?.email ?? '',
            phone: person?.phone ?? '',
            address: person?.address ?? '',
        });

        validationError.value = '';
    },
    { immediate: true },
);

function closeModal(): void {
    if (props.saving) return;
    emit('close');
}

function submit(): void {
    validationError.value = '';

    if (
        form.personType === 'NATURAL' &&
        (!form.firstName.trim() || !form.lastName.trim())
    ) {
        validationError.value =
            'Los nombres y apellidos son obligatorios.';
        return;
    }

    if (
        form.personType === 'LEGAL' &&
        !form.businessName.trim()
    ) {
        validationError.value = 'La razón social es obligatoria.';
        return;
    }

    if (
        Boolean(form.documentType) !==
        Boolean(form.documentNumber.trim())
    ) {
        validationError.value =
            'El tipo y número de documento deben proporcionarse juntos.';
        return;
    }

    const payload: PersonPayload = {
        personType: form.personType,
        firstName:
            form.personType === 'NATURAL'
                ? form.firstName.trim()
                : undefined,
        lastName:
            form.personType === 'NATURAL'
                ? form.lastName.trim()
                : undefined,
        businessName:
            form.personType === 'LEGAL'
                ? form.businessName.trim()
                : undefined,
        documentType: form.documentType || undefined,
        documentNumber: form.documentNumber.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
    };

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
                    aria-labelledby="person-modal-title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-2xl sm:rounded-3xl lg:max-w-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-4 sm:px-7 sm:py-5">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="icon-tile h-11 w-11 shrink-0">
                                <component
                                    :is="form.personType === 'NATURAL' ? UserRound : Building2"
                                    :size="21"
                                />
                            </div>

                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="person-modal-title"
                                        class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base"
                                    >
                                        {{ isEditing ? 'Modificar persona' : 'Registrar persona' }}
                                    </h2>
                                    <span
                                        class="badge"
                                        :class="isEditing ? 'badge-warning' : 'badge-success'"
                                    >
                                        {{ isEditing ? 'Edición' : 'Nuevo' }}
                                    </span>
                                </div>
                                <p class="mt-1 text-[11px] text-slate-400">
                                    Información general y datos de contacto.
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
                            <!-- Tipo de persona -->
                            <section>
                                <div class="mb-2.5">
                                    <p class="section-eyebrow">Clasificación</p>
                                    <h3 class="mt-2 text-[13px] font-extrabold text-slate-900">
                                        Tipo de persona
                                    </h3>
                                </div>

                                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        @click="form.personType = 'NATURAL'"
                                        :aria-pressed="form.personType === 'NATURAL'"
                                        class="group relative flex min-w-0 items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 sm:p-4"
                                        :class="
                                            form.personType === 'NATURAL'
                                                ? 'border-brand-400 bg-gradient-to-br from-brand-50 via-white to-white shadow-[0_10px_30px_-20px_rgba(12,100,68,0.6)] ring-4 ring-brand-100/60'
                                                : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50/70'
                                        "
                                    >
                                        <span
                                            class="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border transition"
                                            :class="
                                                form.personType === 'NATURAL'
                                                    ? 'border-brand-600 bg-brand-600 text-white'
                                                    : 'border-slate-300 bg-white text-transparent'
                                            "
                                        >
                                            <Check :size="10" :stroke-width="3" />
                                        </span>

                                        <span
                                            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                                            :class="
                                                form.personType === 'NATURAL'
                                                    ? 'bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/25'
                                                    : 'bg-slate-100 text-slate-500 group-hover:bg-white'
                                            "
                                        >
                                            <UserRound :size="20" />
                                        </span>

                                        <span class="min-w-0 pr-4">
                                            <span class="block text-[13px] font-extrabold text-slate-800">
                                                Persona natural
                                            </span>
                                            <span class="mt-0.5 block text-[10.5px] leading-4 text-slate-400">
                                                Persona individual con documento
                                            </span>
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        @click="form.personType = 'LEGAL'"
                                        :aria-pressed="form.personType === 'LEGAL'"
                                        class="group relative flex min-w-0 items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 sm:p-4"
                                        :class="
                                            form.personType === 'LEGAL'
                                                ? 'border-brand-400 bg-gradient-to-br from-brand-50 via-white to-white shadow-[0_10px_30px_-20px_rgba(12,100,68,0.6)] ring-4 ring-brand-100/60'
                                                : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50/70'
                                        "
                                    >
                                        <span
                                            class="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full border transition"
                                            :class="
                                                form.personType === 'LEGAL'
                                                    ? 'border-brand-600 bg-brand-600 text-white'
                                                    : 'border-slate-300 bg-white text-transparent'
                                            "
                                        >
                                            <Check :size="10" :stroke-width="3" />
                                        </span>

                                        <span
                                            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                                            :class="
                                                form.personType === 'LEGAL'
                                                    ? 'bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-800/25'
                                                    : 'bg-slate-100 text-slate-500 group-hover:bg-white'
                                            "
                                        >
                                            <Building2 :size="20" />
                                        </span>

                                        <span class="min-w-0 pr-4">
                                            <span class="block text-[13px] font-extrabold text-slate-800">
                                                Persona jurídica
                                            </span>
                                            <span class="mt-0.5 block text-[10.5px] leading-4 text-slate-400">
                                                Empresa, fundación u organización
                                            </span>
                                        </span>
                                    </button>
                                </div>
                            </section>

                            <!-- Información general -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                                        <IdCard :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Información general
                                    </h3>
                                </div>

                                <div
                                    v-if="form.personType === 'NATURAL'"
                                    class="grid gap-4 sm:grid-cols-2"
                                >
                                    <BaseInput
                                        v-model="form.firstName"
                                        label="Nombres"
                                        :icon="UserRound"
                                        placeholder="Ej. Juan Carlos"
                                        maxlength="100"
                                        autocomplete="given-name"
                                        required
                                    />

                                    <BaseInput
                                        v-model="form.lastName"
                                        label="Apellidos"
                                        :icon="UserRound"
                                        placeholder="Ej. Pérez Gómez"
                                        maxlength="100"
                                        autocomplete="family-name"
                                        required
                                    />
                                </div>

                                <BaseInput
                                    v-else
                                    v-model="form.businessName"
                                    label="Razón social"
                                    :icon="Building2"
                                    placeholder="Ej. BootService S.R.L."
                                    maxlength="200"
                                    autocomplete="organization"
                                    required
                                />
                            </section>

                            <!-- Documento -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                        <FileText :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Documento de identidad
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label class="label">Tipo de documento</label>
                                        <BaseSelect
                                            v-model="documentTypeModel"
                                            :options="documentTypeOptions"
                                            :icon="FileText"
                                            aria-label="Tipo de documento"
                                        />
                                    </div>

                                    <BaseInput
                                        v-model="form.documentNumber"
                                        label="Número de documento"
                                        :icon="IdCard"
                                        placeholder="Ej. 12345678"
                                        maxlength="30"
                                    />
                                </div>
                            </section>

                            <!-- Contacto -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                                        <Contact :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Información de contacto
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">
                                    <BaseInput
                                        v-model="form.email"
                                        label="Correo electrónico"
                                        :icon="Mail"
                                        type="email"
                                        placeholder="correo@ejemplo.com"
                                        maxlength="254"
                                        autocomplete="email"
                                    />

                                    <BaseInput
                                        v-model="form.phone"
                                        label="Teléfono"
                                        :icon="Phone"
                                        type="tel"
                                        placeholder="Ej. 70000000"
                                        maxlength="30"
                                        autocomplete="tel"
                                    />
                                </div>

                                <div class="mt-4">
                                    <BaseInput
                                        v-model="form.address"
                                        label="Dirección"
                                        :icon="MapPin"
                                        placeholder="Ciudad, calle y número"
                                        maxlength="255"
                                        autocomplete="street-address"
                                    />
                                </div>
                            </section>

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
                                    {{ saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Registrar persona' }}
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
