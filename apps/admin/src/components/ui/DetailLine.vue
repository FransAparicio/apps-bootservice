<script setup lang="ts">
import type { Component } from 'vue';

withDefaults(
    defineProps<{
        label: string;
        value?: string | null;
        icon: Component;
        href?: string;
        accent?: 'brand' | 'sky' | 'amber' | 'violet';
    }>(),
    {
        value: '',
        href: '',
        accent: 'brand',
    },
);

const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-700 ring-brand-100',
    sky: 'bg-sky-50 text-sky-700 ring-sky-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    violet: 'bg-violet-50 text-violet-700 ring-violet-100',
};
</script>

<template>
    <div class="flex items-start gap-3 px-5 py-3.5 sm:px-6">
        <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1"
            :class="tones[accent]"
        >
            <component :is="icon" :size="15" :stroke-width="1.9" />
        </span>

        <div class="min-w-0 flex-1">
            <p class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                {{ label }}
            </p>

            <a
                v-if="href"
                :href="href"
                class="mt-0.5 inline-block break-all text-[13px] font-semibold leading-5 text-slate-700 underline-offset-2 transition hover:text-brand-700 hover:underline"
            >
                {{ value }}
            </a>

            <p
                v-else
                class="mt-0.5 break-words text-[13px] font-semibold leading-5"
                :class="value ? 'text-slate-700' : 'text-slate-400'"
            >
                {{ value || 'No registrado' }}
            </p>
        </div>
    </div>
</template>
