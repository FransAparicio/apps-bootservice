<script setup lang="ts">
import type { Component } from 'vue';

withDefaults(
    defineProps<{
        name: string;
        meta?: string;
        initials?: string;
        icon?: Component;
        accent?: 'brand' | 'sky' | 'amber' | 'violet';
    }>(),
    {
        meta: '',
        initials: '',
        accent: 'brand',
    },
);

const accents: Record<string, string> = {
    brand: 'from-brand-600 via-brand-800 to-brand-950',
    sky: 'from-sky-500 via-sky-700 to-sky-950',
    amber: 'from-amber-500 via-amber-600 to-amber-800',
    violet: 'from-violet-500 via-violet-700 to-violet-950',
};
</script>

<template>
    <article
        class="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_45px_-28px_rgba(15,23,42,0.45)]"
    >
        <!-- Cabecera tipo tarjeta de presentación -->
        <header
            class="relative bg-gradient-to-br px-5 pb-5 pt-6 text-white sm:px-6"
            :class="accents[accent]"
        >
            <div
                class="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/15 blur-2xl"
                aria-hidden="true"
            />
            <div
                class="pointer-events-none absolute -bottom-16 -left-12 h-32 w-32 rounded-full bg-white/10 blur-2xl"
                aria-hidden="true"
            />

            <div class="relative flex items-center gap-4">
                <div
                    class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-lg font-extrabold tracking-tight text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm"
                >
                    <slot name="avatar">
                        <component
                            :is="icon"
                            v-if="icon"
                            :size="24"
                            :stroke-width="1.9"
                        />
                        <span v-else>{{ initials }}</span>
                    </slot>
                </div>

                <div class="min-w-0 flex-1">
                    <h3 class="break-words text-[17px] font-extrabold leading-snug tracking-tight sm:text-lg">
                        {{ name }}
                    </h3>

                    <p
                        v-if="meta"
                        class="mt-0.5 truncate text-[11.5px] font-medium text-white/75"
                    >
                        {{ meta }}
                    </p>
                </div>
            </div>

            <div
                v-if="$slots.badges"
                class="relative mt-4 flex flex-wrap items-center gap-1.5"
            >
                <slot name="badges" />
            </div>
        </header>

        <!-- Datos esenciales -->
        <div class="divide-y divide-slate-100">
            <slot />
        </div>

        <!-- Pie sutil con trazabilidad -->
        <footer
            v-if="$slots.meta"
            class="border-t border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6"
        >
            <slot name="meta" />
        </footer>
    </article>
</template>
