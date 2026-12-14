<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import {
    X,
    Building2,
    Save,
    Mail,
    Phone,
    MapPin,
    Hash,
    Tag,
    ReceiptText,
    AlertCircle,
    Loader2,
    Contact,
} from 'lucide-vue-next';

import BaseInput from './ui/BaseInput.vue';

import type { Company, CompanyPayload } from '../types/company';

const props = withDefaults(
    defineProps<{
        open: boolean;
        company: Company | null;
        saving?: boolean;
    }>(),
    {
        saving: false,
    },
);

const emit = defineEmits<{
    close: [];
    save: [payload: CompanyPayload];
}>();

const validationError = ref('');

const form = reactive({
    code: '',
    legalName: '',
    tradeName: '',
    taxId: '',
    email: '',
    phone: '',
    address: '',
});

const isEditing = computed(() => Boolean(props.company));

watch(
    () => [props.open, props.company?.id] as const,
    () => {
        if (!props.open) return;

        const company = props.company;

        Object.assign(form, {
            code: company?.code ?? '',
            legalName: company?.legalName ?? '',
            tradeName: company?.tradeName ?? '',
            taxId: company?.taxId ?? '',
            email: company?.email ?? '',
            phone: company?.phone ?? '',
            address: company?.address ?? '',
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

    if (!form.code.trim()) {
        validationError.value =
            'El código de la empresa es obligatorio.';
        return;
    }

    if (form.code.trim().length > 20) {
        validationError.value =
            'El código no puede superar los 20 caracteres.';
        return;
    }

    if (!form.legalName.trim()) {
        validationError.value =
            'La razón social es obligatoria.';
        return;
    }

    if (
        form.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
        validationError.value =
            'El correo electrónico no tiene un formato válido.';
        return;
    }

    const payload: CompanyPayload = {
        code: form.code.trim().toUpperCase(),
        legalName: form.legalName.trim(),
        tradeName: form.tradeName.trim() || null,
        taxId: form.taxId.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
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
                    aria-labelledby="company-modal-title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-2xl sm:rounded-3xl lg:max-w-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-4 sm:px-7 sm:py-5">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="icon-tile h-11 w-11 shrink-0">
                                <Building2 :size="21" />
                            </div>

                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="company-modal-title"
                                        class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base"
                                    >
                                        {{ isEditing ? 'Modificar empresa' : 'Registrar empresa' }}
                                    </h2>
                                    <span
                                        class="badge"
                                        :class="isEditing ? 'badge-warning' : 'badge-success'"
                                    >
                                        {{ isEditing ? 'Edición' : 'Nueva' }}
                                    </span>
                                </div>
                                <p class="mt-1 text-[11px] text-slate-400">
                                    Datos corporativos, fiscales y de contacto.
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
                            <!-- Identificación -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                                        <Hash :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Identificación corporativa
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
                                    <BaseInput
                                        v-model="form.code"
                                        label="Código"
                                        :icon="Hash"
                                        placeholder="Ej. BOOT"
                                        maxlength="20"
                                        autocomplete="off"
                                        class="uppercase"
                                        required
                                        hint="Código único, máx. 20 caracteres."
                                    />

                                    <BaseInput
                                        v-model="form.legalName"
                                        label="Razón social"
                                        :icon="Building2"
                                        placeholder="Ej. BootService S.R.L."
                                        maxlength="150"
                                        autocomplete="organization"
                                        required
                                    />
                                </div>

                                <div class="mt-4">
                                    <BaseInput
                                        v-model="form.tradeName"
                                        label="Nombre comercial"
                                        :icon="Tag"
                                        placeholder="Ej. BootService"
                                        maxlength="150"
                                        autocomplete="organization"
                                    />
                                </div>
                            </section>

                            <!-- Datos fiscales -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-700 ring-1 ring-violet-100">
                                        <ReceiptText :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Datos fiscales
                                    </h3>
                                </div>

                                <BaseInput
                                    v-model="form.taxId"
                                    label="Identificación tributaria"
                                    :icon="ReceiptText"
                                    placeholder="Ej. 1234567890"
                                    maxlength="30"
                                    autocomplete="off"
                                    hint="NIT, RUC o identificación fiscal de la empresa."
                                />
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
                                        placeholder="contacto@empresa.com"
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
                                    {{ saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Registrar empresa' }}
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
