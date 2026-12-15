<script setup lang="ts">
import type { Component } from 'vue';

import { X } from 'lucide-vue-next';

withDefaults(
    defineProps<{
        open: boolean;
        title: string;
        subtitle?: string;
        icon: Component;
        accent?: 'brand' | 'sky' | 'amber' | 'violet';
        loading?: boolean;
    }>(),
    {
        subtitle: '',
        accent: 'brand',
        loading: false,
    },
);

const emit = defineEmits<{
    close: [];
}>();

const accents: Record<string, string> = {
    brand: 'from-brand-500 to-brand-800 shadow-brand-700/30',
    sky: 'from-sky-400 to-sky-700 shadow-sky-700/30',
    amber: 'from-amber-400 to-amber-600 shadow-amber-600/30',
    violet: 'from-violet-400 to-violet-700 shadow-violet-700/30',
};

function requestClose(): void {
    emit('close');
}
</script>

<template>
    <Teleport to="body">
        <Transition name="modal">
            <div
                v-if="open"
                class="fixed inset-0 z-[100] flex items-stretch justify-center bg-brand-950/70 p-0 backdrop-blur-[6px] sm:items-center sm:p-5"
                @click.self="requestClose"
            >
                <section
                    role="dialog"
                    aria-modal="true"
                    :aria-label="title"
                    class="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden border border-white/20 bg-white shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-2.5rem)] sm:max-w-xl sm:rounded-3xl"
                >
                    <div class="h-1 w-full shrink-0 bg-gradient-to-r from-brand-700 via-emerald-400 to-gold-400" />

                    <div
                        v-if="loading"
                        class="h-0.5 w-full shrink-0 animate-pulse bg-gradient-to-r from-brand-400 via-gold-400 to-brand-400"
                        aria-hidden="true"
                    />

                    <header class="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-brand-50/40 px-5 py-3.5 sm:px-6">
                        <div class="flex min-w-0 items-center gap-3">
                            <div
                                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md"
                                :class="accents[accent]"
                            >
                                <component :is="icon" :size="17" :stroke-width="1.9" />
                            </div>

                            <div class="min-w-0">
                                <p class="truncate text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                                    {{ subtitle || 'Detalle del registro' }}
                                </p>
                                <h2 class="truncate text-[14px] font-extrabold tracking-tight text-slate-900">
                                    {{ title }}
                                </h2>
                            </div>
                        </div>

                        <button
                            type="button"
                            aria-label="Cerrar detalle"
                            @click="requestClose"
                            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-slate-400 transition hover:border-slate-200 hover:bg-white hover:text-slate-700"
                        >
                            <X :size="19" />
                        </button>
                    </header>

                    <div class="min-h-0 flex-1 animate-fade-up overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
                        <slot />
                    </div>

                    <footer class="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-white px-5 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:px-6">
                        <slot name="footer">
                            <button
                                type="button"
                                class="btn btn-secondary w-full sm:w-auto"
                                @click="requestClose"
                            >
                                Cerrar
                            </button>
                        </slot>
                    </footer>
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
