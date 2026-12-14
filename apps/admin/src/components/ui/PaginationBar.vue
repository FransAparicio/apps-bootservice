<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const props = withDefaults(
    defineProps<{
        page: number;
        limit: number;
        total: number;
        loading?: boolean;
        disabled?: boolean;
    }>(),
    {
        loading: false,
        disabled: false,
    },
);

const emit = defineEmits<{
    change: [page: number];
}>();

const totalPages = computed(() =>
    Math.max(1, Math.ceil(props.total / props.limit)),
);

const firstRecord = computed(() =>
    props.total === 0 ? 0 : (props.page - 1) * props.limit + 1,
);

const lastRecord = computed(() =>
    Math.min(props.page * props.limit, props.total),
);

const pageNumbers = computed<(number | '...')[]>(() => {
    const total = totalPages.value;
    const current = props.page;

    if (total <= 7) {
        return Array.from({ length: total }, (_, index) => index + 1);
    }

    const pages: (number | '...')[] = [1];

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) pages.push('...');

    for (let page = start; page <= end; page += 1) {
        pages.push(page);
    }

    if (end < total - 1) pages.push('...');

    pages.push(total);

    return pages;
});

function goTo(page: number): void {
    if (
        page < 1 ||
        page > totalPages.value ||
        page === props.page ||
        props.loading ||
        props.disabled
    ) {
        return;
    }

    emit('change', page);
}
</script>

<template>
    <div class="flex flex-col items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/40 px-5 py-4 sm:flex-row">
        <p class="text-[11.5px] text-slate-500">
            Mostrando
            <strong class="font-extrabold text-slate-700">{{ firstRecord }}–{{ lastRecord }}</strong>
            de
            <strong class="font-extrabold text-slate-700">{{ total }}</strong>
            registros
        </p>

        <div class="flex items-center gap-1.5">
            <button
                type="button"
                aria-label="Página anterior"
                :disabled="page <= 1 || loading || disabled"
                class="page-btn disabled:cursor-not-allowed disabled:opacity-40"
                @click="goTo(page - 1)"
            >
                <ChevronLeft :size="16" />
            </button>

            <template v-for="(item, index) in pageNumbers" :key="`${item}-${index}`">
                <span
                    v-if="item === '...'"
                    class="px-1 text-xs font-bold text-slate-400"
                >
                    …
                </span>

                <button
                    v-else
                    type="button"
                    :aria-label="`Ir a la página ${item}`"
                    :aria-current="item === page ? 'page' : undefined"
                    :disabled="loading || disabled"
                    :class="[
                        'page-btn',
                        item === page ? 'page-btn-active' : '',
                    ]"
                    @click="goTo(item)"
                >
                    {{ item }}
                </button>
            </template>

            <button
                type="button"
                aria-label="Página siguiente"
                :disabled="page >= totalPages || loading || disabled"
                class="page-btn disabled:cursor-not-allowed disabled:opacity-40"
                @click="goTo(page + 1)"
            >
                <ChevronRight :size="16" />
            </button>
        </div>
    </div>
</template>
