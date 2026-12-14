<script setup lang="ts">
import type { Component } from 'vue';

withDefaults(
    defineProps<{
        label?: string;
        icon?: Component;
        type?: string;
        placeholder?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        maxlength?: number | string;
        autocomplete?: string;
        disabled?: boolean;
        inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
    }>(),
    {
        type: 'text',
        disabled: false,
    },
);

const model = defineModel<string>({ default: '' });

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
                :type="type"
                :placeholder="placeholder"
                :maxlength="maxlength"
                :autocomplete="autocomplete"
                :disabled="disabled"
                :required="required"
                :inputmode="inputmode"
                :class="[
                    'input-base',
                    icon ? 'input-with-icon' : '',
                    error ? 'input-invalid' : '',
                ]"
            />
        </div>

        <p v-if="error" class="mt-1.5 text-[11px] font-semibold text-rose-600">
            {{ error }}
        </p>
        <p v-else-if="hint" class="mt-1.5 text-[11px] text-slate-400">
            {{ hint }}
        </p>
    </div>
</template>
