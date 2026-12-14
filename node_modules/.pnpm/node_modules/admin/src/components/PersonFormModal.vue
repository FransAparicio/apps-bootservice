<script setup lang="ts">
import { reactive, ref, watch } from 'vue';

import {
    X,
    UserRound,
    Building2,
    Save,
    FileText,
    Mail,
    Phone,
    MapPin,
} from 'lucide-vue-next';

import type {
    Person,
    PersonPayload,
    PersonType,
    DocumentType,
} from '../types/person';

const props = defineProps<{
    open: boolean;
    person: Person | null;
}>();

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

function closeModal() {
    emit('close');
}

function submit() {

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
        validationError.value =
            'La razón social es obligatoria.';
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

        documentNumber:
            form.documentNumber.trim() || undefined,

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
                class="fixed inset-0 z-[100] flex items-stretch justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-5"
                @click.self="closeModal"
                @keydown.esc="closeModal"
            >

                <!-- CONTENEDOR -->
                <section
                    role="dialog"
                    aria-modal="true"
                    :aria-labelledby="'person-modal-title'"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-2xl sm:rounded-2xl lg:max-w-3xl"
                >

                    <!-- ENCABEZADO FIJO -->
                    <header class="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7 sm:py-5">

                        <div class="flex min-w-0 items-center gap-3">

                            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                <UserRound :size="23"/>
                            </div>

                            <div class="min-w-0">

                                <h2
                                    id="person-modal-title"
                                    class="truncate text-base font-bold text-slate-800 sm:text-lg"
                                >
                                    {{ person ? 'Modificar persona' : 'Registrar persona' }}
                                </h2>

                                <p class="mt-1 text-xs text-slate-400">
                                    Información general y datos de contacto.
                                </p>

                            </div>

                        </div>

                        <button
                            type="button"
                            aria-label="Cerrar formulario"
                            @click="closeModal"
                            class="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X :size="21"/>
                        </button>

                    </header>

                    <!-- FORMULARIO -->
                    <form
                        @submit.prevent="submit"
                        class="flex min-h-0 flex-1 flex-col"
                    >

                        <!-- CUERPO CON SCROLL -->
                        <div class="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">

                            <!-- TIPO -->
                            <section>

                                <div class="mb-3">
                                    <h3 class="text-sm font-bold text-slate-800">
                                        Tipo de persona
                                    </h3>

                                    <p class="mt-1 text-xs text-slate-400">
                                        Selecciona el tipo de registro.
                                    </p>
                                </div>

                                <div class="grid grid-cols-2 gap-3">

                                    <button
                                        type="button"
                                        @click="form.personType = 'NATURAL'"
                                        :aria-pressed="form.personType === 'NATURAL'"
                                        :class="form.personType === 'NATURAL'
                                            ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100'
                                            : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50'"
                                        class="flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4"
                                    >

                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                                            <UserRound :size="21"/>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="text-sm font-bold text-slate-800">
                                                Natural
                                            </p>

                                            <p class="mt-1 text-[11px] text-slate-500">
                                                Persona individual
                                            </p>
                                        </div>

                                    </button>

                                    <button
                                        type="button"
                                        @click="form.personType = 'LEGAL'"
                                        :aria-pressed="form.personType === 'LEGAL'"
                                        :class="form.personType === 'LEGAL'
                                            ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100'
                                            : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50'"
                                        class="flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4"
                                    >

                                        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                                            <Building2 :size="21"/>
                                        </div>

                                        <div class="min-w-0">
                                            <p class="text-sm font-bold text-slate-800">
                                                Jurídica
                                            </p>

                                            <p class="mt-1 text-[11px] text-slate-500">
                                                Empresa u organización
                                            </p>
                                        </div>

                                    </button>

                                </div>

                            </section>

                            <!-- DATOS GENERALES -->
                            <section class="space-y-4">

                                <div class="border-b border-slate-100 pb-3">
                                    <h3 class="text-sm font-bold text-slate-800">
                                        Información general
                                    </h3>
                                </div>

                                <div
                                    v-if="form.personType === 'NATURAL'"
                                    class="grid gap-4 sm:grid-cols-2"
                                >

                                    <div>
                                        <label class="mb-2 block text-xs font-semibold text-slate-600">
                                            Nombres <span class="text-red-500">*</span>
                                        </label>

                                        <input
                                            v-model="form.firstName"
                                            type="text"
                                            maxlength="100"
                                            autocomplete="given-name"
                                            placeholder="Ej. Juan"
                                            required
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label class="mb-2 block text-xs font-semibold text-slate-600">
                                            Apellidos <span class="text-red-500">*</span>
                                        </label>

                                        <input
                                            v-model="form.lastName"
                                            type="text"
                                            maxlength="100"
                                            autocomplete="family-name"
                                            placeholder="Ej. Pérez"
                                            required
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        />
                                    </div>

                                </div>

                                <div v-else>

                                    <label class="mb-2 block text-xs font-semibold text-slate-600">
                                        Razón social <span class="text-red-500">*</span>
                                    </label>

                                    <input
                                        v-model="form.businessName"
                                        type="text"
                                        maxlength="200"
                                        placeholder="Ej. BootService S.R.L."
                                        required
                                        class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                    />

                                </div>

                            </section>

                            <!-- DOCUMENTO -->
                            <section class="space-y-4">

                                <div class="flex items-center gap-2 border-b border-slate-100 pb-3">
                                    <FileText :size="17" class="text-brand-700"/>

                                    <h3 class="text-sm font-bold text-slate-800">
                                        Documento de identidad
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">

                                    <div>

                                        <label class="mb-2 block text-xs font-semibold text-slate-600">
                                            Tipo de documento
                                        </label>

                                        <select
                                            v-model="form.documentType"
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        >

                                            <option value="">
                                                Sin documento
                                            </option>

                                            <option value="CI">
                                                Cédula de identidad
                                            </option>

                                            <option value="NIT">
                                                NIT
                                            </option>

                                            <option value="PASSPORT">
                                                Pasaporte
                                            </option>

                                            <option value="OTHER">
                                                Otro
                                            </option>

                                        </select>

                                    </div>

                                    <div>

                                        <label class="mb-2 block text-xs font-semibold text-slate-600">
                                            Número de documento
                                        </label>

                                        <input
                                            v-model="form.documentNumber"
                                            type="text"
                                            maxlength="30"
                                            placeholder="Número de documento"
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        />

                                    </div>

                                </div>

                            </section>

                            <!-- CONTACTO -->
                            <section class="space-y-4">

                                <div class="flex items-center gap-2 border-b border-slate-100 pb-3">
                                    <Phone :size="17" class="text-brand-700"/>

                                    <h3 class="text-sm font-bold text-slate-800">
                                        Información de contacto
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-2">

                                    <div>

                                        <label class="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                                            <Mail :size="14"/>
                                            Correo electrónico
                                        </label>

                                        <input
                                            v-model="form.email"
                                            type="email"
                                            maxlength="254"
                                            autocomplete="email"
                                            placeholder="correo@ejemplo.com"
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        />

                                    </div>

                                    <div>

                                        <label class="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                                            <Phone :size="14"/>
                                            Teléfono
                                        </label>

                                        <input
                                            v-model="form.phone"
                                            type="tel"
                                            maxlength="30"
                                            autocomplete="tel"
                                            placeholder="70000000"
                                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                        />

                                    </div>

                                </div>

                                <div>

                                    <label class="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                                        <MapPin :size="14"/>
                                        Dirección
                                    </label>

                                    <input
                                        v-model="form.address"
                                        type="text"
                                        maxlength="255"
                                        autocomplete="street-address"
                                        placeholder="Dirección de la persona"
                                        class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 sm:text-sm"
                                    />

                                </div>

                            </section>

                            <!-- ERROR -->
                            <div
                                v-if="validationError"
                                role="alert"
                                class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                            >
                                <span class="font-bold">!</span>
                                {{ validationError }}
                            </div>

                        </div>

                        <!-- PIE FIJO -->
                        <footer class="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">

                            <button
                                type="button"
                                @click="closeModal"
                                class="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                class="flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-700/20 transition hover:bg-brand-800 active:scale-[0.98]"
                            >
                                <Save :size="17"/>

                                {{ person ? 'Guardar cambios' : 'Registrar persona' }}
                            </button>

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
    transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from section,
.modal-leave-to section {
    transform: translateY(12px);
}
</style>