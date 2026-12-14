<script setup lang="ts">
import type { Component } from 'vue';

import type { BadgeTone, Tone } from '../../types/ui';
import StatusBadge from './StatusBadge.vue';

withDefaults(
    defineProps<{
        label: string;
        value: string | number;
        icon: Component;
        tone?: Tone;
        hint?: string;
        badge?: string;
        badgeTone?: BadgeTone;
    }>(),
    {
        tone: 'brand',
        badgeTone: 'neutral',
    },
);

const tones: Record<
    Tone,
    { tile: string; blob: string; line: string }
> = {
    brand: {
        tile: 'from-brand-500 to-brand-800 shadow-brand-700/30',
        blob: 'bg-brand-300/30',
        line: 'from-brand-400 via-emerald-300 to-transparent',
    },
    sky: {
        tile: 'from-sky-400 to-sky-700 shadow-sky-700/30',
        blob: 'bg-sky-300/30',
        line: 'from-sky-400 via-cyan-300 to-transparent',
    },
    amber: {
        tile: 'from-amber-400 to-amber-600 shadow-amber-600/30',
        blob: 'bg-amber-300/30',
        line: 'from-amber-400 via-gold-300 to-transparent',
    },
    violet: {
        tile: 'from-violet-400 to-violet-700 shadow-violet-700/30',
        blob: 'bg-violet-300/30',
        line: 'from-violet-400 via-fuchsia-300 to-transparent',
    },
    rose: {
        tile: 'from-rose-400 to-rose-600 shadow-rose-600/30',
        blob: 'bg-rose-300/30',
        line: 'from-rose-400 via-pink-300 to-transparent',
    },
    slate: {
        tile: 'from-slate-500 to-slate-800 shadow-slate-800/30',
        blob: 'bg-slate-300/30',
        line: 'from-slate-400 via-slate-300 to-transparent',
    },
};
</script>

<template>
    <article class="card card-hover group relative overflow-hidden p-5">
        <div
            class="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-3xl"
            :class="tones[tone].blob"
            aria-hidden="true"
        />

        <div class="relative flex items-start justify-between gap-3">
            <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:scale-105"
                :class="tones[tone].tile"
            >
                <component :is="icon" :size="21" :stroke-width="1.9" />
            </div>

            <StatusBadge
                v-if="badge"
                :label="badge"
                :tone="badgeTone"
            />

            <slot name="action" />
        </div>

        <p class="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {{ label }}
        </p>

        <p class="mt-1.5 text-[1.7rem] font-extrabold leading-none tracking-tight text-slate-900">
            {{ value }}
        </p>

        <p v-if="hint" class="mt-2 text-[11px] leading-5 text-slate-400">
            {{ hint }}
        </p>

        <div
            class="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r opacity-60"
            :class="tones[tone].line"
            aria-hidden="true"
        />
    </article>
</template>
