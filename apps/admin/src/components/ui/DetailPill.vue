<script setup lang="ts">
import type { Component } from 'vue';

withDefaults(
    defineProps<{
        tone?: 'light' | 'success' | 'danger' | 'warning';
        icon?: Component;
        dot?: boolean;
    }>(),
    {
        tone: 'light',
        dot: true,
    },
);

const tones: Record<string, string> = {
    light: 'bg-white/12 text-white ring-white/25',
    success: 'bg-emerald-400/15 text-emerald-50 ring-emerald-200/30',
    danger: 'bg-rose-500/20 text-rose-50 ring-rose-200/30',
    warning: 'bg-amber-300/20 text-amber-50 ring-amber-200/30',
};

const dots: Record<string, string> = {
    light: 'bg-white/70',
    success: 'bg-emerald-300',
    danger: 'bg-rose-300',
    warning: 'bg-amber-300',
};
</script>

<template>
    <span
        class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ring-1 ring-inset"
        :class="tones[tone]"
    >
        <span
            v-if="dot"
            class="h-1.5 w-1.5 shrink-0 rounded-full"
            :class="dots[tone]"
            aria-hidden="true"
        />
        <component
            :is="icon"
            v-if="icon"
            :size="11"
            :stroke-width="2.1"
            class="shrink-0"
        />
        <slot />
    </span>
</template>
