<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';

import {
    X,
    Store,
    Save,
    Mail,
    Phone,
    MapPin,
    Hash,
    Building2,
    AlertCircle,
    Loader2,
    Contact,
} from 'lucide-vue-next';

import BaseInput from './ui/BaseInput.vue';
import BaseSelect from './ui/BaseSelect.vue';

import { useCompaniesStore } from '../stores/companies';

import type { Branch, BranchPayload } from '../types/branch';
import type { SelectOption } from '../types/ui';

const props = withDefaults(
    defineProps<{
        open: boolean;
        branch: Branch | null;
        saving?: boolean;
        defaultCompanyId?: string;
    }>(),
    {
        saving: false,
        defaultCompanyId: '',
    },
);

const emit = defineEmits<{
    close: [];
    save: [payload: BranchPayload];
}>();

const companiesStore = useCompaniesStore();

const validationError = ref('');

const form = reactive({
    companyId: '',
    code: '',
    name: '',
    address: '',
    phone: '',
    email: '',
});

const isEditing = computed(() => Boolean(props.branch));

const companySelectOptions = computed<SelectOption[]>(() => [
    {
        label: companiesStore.loadingOptions
            ? 'Cargando empresas…'
            : 'Selecciona una empresa',
        value: '',
        disabled: true,
    },
    ...companiesStore.options.map((company) => ({
        label: `${company.code} · ${company.legalName}${company.isActive ? '' : ' (inactiva)'}`,
        value: company.id,
    })),
]);

const companyModel = computed<string | number | boolean | null>({
    get: () => form.companyId,
    set: (value) => {
        form.companyId = typeof value === 'string' ? value : '';
    },
});

function applyDefaultCompany(): void {
    if (props.branch || form.companyId) return;

    const preferred = companiesStore.options.find(
        (company) => company.id === props.defaultCompanyId,
    );

    const fallback = companiesStore.options.find(
        (company) => company.isActive,
    );

    form.companyId =
        preferred?.id ?? fallback?.id ?? companiesStore.options[0]?.id ?? '';
}

watch(
    () => [props.open, props.branch?.id] as const,
    async () => {
        if (!props.open) return;

        const branch = props.branch;

        Object.assign(form, {
            companyId: branch?.companyId ?? '',
            code: branch?.code ?? '',
            name: branch?.name ?? '',
            address: branch?.address ?? '',
            phone: branch?.phone ?? '',
            email: branch?.email ?? '',
        });

        validationError.value = '';

        if (companiesStore.options.length === 0) {
            await companiesStore.fetchOptions();
        }

        applyDefaultCompany();
    },
    { immediate: true },
);

watch(
    () => companiesStore.options.length,
    () => {
        applyDefaultCompany();
    },
);

function closeModal(): void {
    if (props.saving) return;
    emit('close');
}

function submit(): void {
    validationError.value = '';

    if (!form.companyId) {
        validationError.value =
            'Selecciona la empresa a la que pertenece la sucursal.';
        return;
    }

    if (!form.code.trim()) {
        validationError.value =
            'El código de la sucursal es obligatorio.';
        return;
    }

    if (form.code.trim().length > 20) {
        validationError.value =
            'El código no puede superar los 20 caracteres.';
        return;
    }

    if (!form.name.trim()) {
        validationError.value =
            'El nombre de la sucursal es obligatorio.';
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

    const payload: BranchPayload = {
        companyId: form.companyId,
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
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
                    aria-labelledby="branch-modal-title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-2xl sm:rounded-3xl lg:max-w-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-4 sm:px-7 sm:py-5">
                        <div class="flex min-w-0 items-center gap-3">
                            <div class="icon-tile h-11 w-11 shrink-0">
                                <Store :size="21" />
                            </div>

                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="branch-modal-title"
                                        class="truncate text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base"
                                    >
                                        {{ isEditing ? 'Modificar sucursal' : 'Registrar sucursal' }}
                                    </h2>
                                    <span
                                        class="badge"
                                        :class="isEditing ? 'badge-warning' : 'badge-success'"
                                    >
                                        {{ isEditing ? 'Edición' : 'Nueva' }}
                                    </span>
                                </div>
                                <p class="mt-1 text-[11px] text-slate-400">
                                    Ubicación y datos de contacto de la sucursal.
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
                            <div
                                v-if="!companiesStore.loadingOptions && companiesStore.options.length === 0"
                                class="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-[12px] font-semibold text-amber-800"
                            >
                                <Building2 :size="16" class="mt-0.5 shrink-0" />
                                <span>
                                    No hay empresas registradas. Registra una empresa antes de crear sucursales.
                                </span>
                            </div>

                            <!-- Empresa -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                        <Building2 :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Empresa propietaria
                                    </h3>
                                </div>

                                <div>
                                    <label class="label">
                                        Empresa <span class="text-rose-500">*</span>
                                    </label>
                                    <BaseSelect
                                        v-model="companyModel"
                                        :options="companySelectOptions"
                                        :icon="Building2"
                                        aria-label="Empresa propietaria"
                                    />
                                    <p class="mt-1.5 text-[11px] text-slate-400">
                                        Cada sucursal pertenece a una única empresa.
                                    </p>
                                </div>
                            </section>

                            <!-- Identificación -->
                            <section>
                                <div class="mb-3 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                                        <Store :size="15" />
                                    </span>
                                    <h3 class="text-[12.5px] font-extrabold text-slate-900">
                                        Identificación de la sucursal
                                    </h3>
                                </div>

                                <div class="grid gap-4 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
                                    <BaseInput
                                        v-model="form.code"
                                        label="Código"
                                        :icon="Hash"
                                        placeholder="Ej. SUC-01"
                                        maxlength="20"
                                        autocomplete="off"
                                        class="uppercase"
                                        required
                                        hint="Único dentro de la empresa."
                                    />

                                    <BaseInput
                                        v-model="form.name"
                                        label="Nombre de la sucursal"
                                        :icon="Store"
                                        placeholder="Ej. Sucursal Central"
                                        maxlength="150"
                                        autocomplete="organization"
                                        required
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
                                        placeholder="sucursal@empresa.com"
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
                                        placeholder="Av. Principal 123, Ciudad"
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
                                    :disabled="saving || (!companiesStore.loadingOptions && companiesStore.options.length === 0)"
                                    class="btn btn-primary min-w-[9.5rem]"
                                >
                                    <Loader2
                                        v-if="saving"
                                        :size="16"
                                        class="animate-spin"
                                    />
                                    <Save v-else :size="16" />
                                    {{ saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Registrar sucursal' }}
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
