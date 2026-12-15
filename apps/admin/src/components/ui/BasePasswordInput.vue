<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Component } from 'vue';
import { Eye, EyeOff } from 'lucide-vue-next';

withDefaults(
    defineProps<{
        label?: string;
        icon?: Component;
        placeholder?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        maxlength?: number | string;
        autocomplete?: string;
        disabled?: boolean;
    }>(),
    {
        disabled: false,
    },
);

const model = defineModel<string>({ default: '' });

const visible = ref(false);

const inputType = computed(() => (visible.value ? 'text' : 'password'));

defineOptions({ inheritAttrs: false });
</script>

<template>
    <div>
        <label v-if="label" class="label">
            {{ label }}
            <span v-if="required" class="text-rose-500">*</span>
        </label>

        <div class="group relative">
            <component
                :is="icon"
                v-if="icon"
                :size="17"
                :stroke-width="1.9"
                class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-brand-600"
            />

            <input
                v-bind="$attrs"
                v-model="model"
                :type="inputType"
                :placeholder="placeholder"
                :maxlength="maxlength"
                :autocomplete="autocomplete"
                :disabled="disabled"
                :required="required"
                :class="[
                    'input-base pr-11',
                    icon ? 'input-with-icon' : '',
                    error ? 'input-invalid' : '',
                ]"
            />

            <button
                type="button"
                :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                :title="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                tabindex="-1"
                class="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                @click="visible = !visible"
            >
                <EyeOff v-if="visible" :size="16" />
                <Eye v-else :size="16" />
            </button>
        </div>

        <p v-if="error" class="mt-1.5 text-[11px] font-semibold text-rose-600">
            {{ error }}
        </p>
        <p v-else-if="hint" class="mt-1.5 text-[11px] text-slate-400">
            {{ hint }}
        </p>
    </div>
</template>
